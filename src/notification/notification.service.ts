/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Injectable, Logger } from '@nestjs/common';

import { UserService } from '../user/user.service';

import { NotificationTemplate } from './domain/abstract/notification-template.abstract';
import { ChannelAdapterFactory } from './factories/channel-adapter.factory';
import { ChannelType } from './domain/enums/channel.enum';
import { NotificationPayload } from './domain/interfaces/notification-payload.interface';
import { NotificationTemplateRepository } from './infrastructure/repositories/notification-template.repository';
import { NotificationEventRepository } from './infrastructure/repositories/notification-event.repository';
import { NotificationTemplateEntity } from './domain/entities/notification-template.entity';
import { ChannelEntity } from './domain/entities/channel.entity';
import { NotificationEventEntity } from './domain/entities/notification-event.entity';
import { UserContactInfoEntity } from '../user/entities/user-contact-info.entity';
import { UserDeviceInfoEntity } from '../user/entities/user-device-info.entity';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    private readonly channelFactory: ChannelAdapterFactory,
    private readonly templateRepo: NotificationTemplateRepository,
    private readonly eventRepo: NotificationEventRepository,
    private readonly userService: UserService,
  ) {}

  async sendNotification<TContext>(
    defaultTemplate: NotificationTemplate<TContext>,
    userId: string,
    context: TContext,
  ): Promise<void> {
    const templateName = defaultTemplate.templateName;
    this.logger.log(`Sending notification: ${templateName} → user=${userId}`);

    //
    // 1. Load or create template
    //
    const template = await this.loadOrCreateTemplate(defaultTemplate, userId);

    //
    // 2. Build payload
    //
    const payload = this.buildPayload(context, template, defaultTemplate);

    //
    // 3. Load channels from DB
    //
    const enabledChannels = await this.resolveChannels(template);

    console.log({ channels: enabledChannels.map((c) => c.name) });

    if (enabledChannels.length === 0) {
      this.logger.warn(`Template ${templateName} has no enabled channels`);
      return;
    }

    //
    // 4. Load user contact + device info
    //
    const { contact, devices } =
      await this.userService.getUserNotificationProfile(userId);

    //
    // 5. Anti-spam / dedupe
    //
    await this.validateNoDuplicates(template, userId, enabledChannels);

    //
    // 6. Create notification_event rows
    //
    const events = await this.createEvents(template, userId, enabledChannels);

    //
    // 7. Send via channels (parallel)
    //
    await Promise.all(
      events.map((event) =>
        this.deliverEvent(event, payload, contact, devices),
      ),
    );
  }

  private async loadOrCreateTemplate<TContext>(
    template: NotificationTemplate<TContext>,
    userId: string,
  ): Promise<NotificationTemplateEntity> {
    const name = template.templateName;

    const existing = await this.templateRepo.findUserTemplate(name, userId);
    if (existing) return existing;

    const saved = await this.templateRepo.createDefaultUserTemplate(
      name,
      userId,
      template.defaultTitle,
      template.defaultMessage,
    );

    return saved;
  }

  private async resolveChannels(template: NotificationTemplateEntity) {
    return this.templateRepo.findEnabledChannels(template.id);
  }

  private async validateNoDuplicates(
    template: NotificationTemplateEntity,
    userId: string,
    channels: ChannelEntity[],
  ) {
    const templateId = template.id;
    const windowMinutes = 10; // configurable later

    for (const channel of channels) {
      const dedupKey = `${templateId}:${userId}:${channel.name.toLowerCase()}`;

      const recent = await this.eventRepo.findRecentByDedupKey(
        dedupKey,
        windowMinutes,
      );

      if (recent) {
        throw new Error(
          `Duplicate notification prevented: template=${templateId} user=${userId} channel=${channel.name}`,
        );
      }
    }
  }

  private async createEvents(
    template: NotificationTemplateEntity,
    userId: string,
    channels: { id: string; type: ChannelType }[],
  ) {
    const templateId = template.id;

    const channelIds = channels.map((c) => c.id);
    const dedupKeys = channels.map(
      (c) => `${templateId}:${userId}:${c.type.toLowerCase()}`,
    );

    return this.eventRepo.createEvents({
      template: await this.templateRepo.findTemplateById(templateId),
      userId,
      channelIds,
      dedupKeys,
    });
  }

  private buildPayload<TContext>(
    context: TContext,
    template: NotificationTemplateEntity,
    defaultTemplate: NotificationTemplate<TContext>,
  ): NotificationPayload {
    const variables = defaultTemplate.buildVariables(context);
    const title = this.render(
      template.title ?? defaultTemplate.defaultTitle,
      variables,
    );
    const body = this.render(
      template.message ?? defaultTemplate.defaultMessage,
      variables,
    );
    return {
      title,
      body,
    };
  }

  private render(template: string, variables: Record<string, any>): string {
    return template.replace(/{{(.*?)}}/g, (_, key) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const value = variables[(key as string).trim()];
      return value !== undefined ? String(value) : '';
    });
  }

  private async deliverEvent(
    event: NotificationEventEntity,
    payload: NotificationPayload,
    contact: UserContactInfoEntity,
    devices: UserDeviceInfoEntity[],
  ): Promise<void> {
    const channelType = event.channel.type;

    const target =
      channelType === ChannelType.PUSH_APNS ||
      channelType === ChannelType.PUSH_FCM
        ? devices
        : contact;

    const channelAdapter = this.channelFactory.get(channelType);

    const maxRetries = 3;
    const baseDelay = 300; // ms

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const providerId = await channelAdapter.send(target, payload);
        await this.eventRepo.markSuccess(event.id, providerId ?? '');
        return;
      } catch (err) {
        this.logger.error(
          `[${channelType}] delivery failed attempt ${attempt}: ${err}`,
        );

        if (attempt === maxRetries) {
          await this.eventRepo.markFailure(
            event.id,
            err.message ?? String(err),
          );
          return;
        }

        const delay = baseDelay * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
}

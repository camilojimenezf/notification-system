import { ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { isDevelopment, isTest } from '../config/env';

import { ChannelEntity } from '../notification/domain/entities/channel.entity';
import { NotificationTemplateEntity } from '../notification/domain/entities/notification-template.entity';
import { NotificationTemplateChannelEntity } from '../notification/domain/entities/notification-template-channel.entity';
import { UserContactInfoEntity } from '../user/entities/user-contact-info.entity';
import { UserDeviceInfoEntity } from '../user/entities/user-device-info.entity';

import {
  SEED_CHANNELS,
  SEED_USER_CONTACT_INFO,
  SEED_USER_DEVICE_INFO,
  SEED_NOTIFICATION_TEMPLATES,
  SEED_NOTIFICATION_TEMPLATE_CHANNELS,
} from './data/seed-data';
import { NotificationEventEntity } from 'src/notification/domain/entities/notification-event.entity';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);
  private readonly isDev: boolean;
  private readonly isTest: boolean;

  constructor(
    @InjectRepository(ChannelEntity)
    private readonly channelRepo: Repository<ChannelEntity>,

    @InjectRepository(NotificationTemplateEntity)
    private readonly templateRepo: Repository<NotificationTemplateEntity>,

    @InjectRepository(NotificationTemplateChannelEntity)
    private readonly templateChannelRepo: Repository<NotificationTemplateChannelEntity>,

    @InjectRepository(NotificationEventEntity)
    private readonly eventRepo: Repository<NotificationEventEntity>,

    @InjectRepository(UserContactInfoEntity)
    private readonly contactRepo: Repository<UserContactInfoEntity>,

    @InjectRepository(UserDeviceInfoEntity)
    private readonly deviceRepo: Repository<UserDeviceInfoEntity>,
  ) {
    this.isDev = isDevelopment;
    this.isTest = isTest;
  }

  async executeSeed() {
    if (!this.isDev && !this.isTest) {
      throw new ForbiddenException(
        'This seed can only run in development or test mode.',
      );
    }

    this.logger.log('Starting Notification seed process...');

    await this.deleteTables();
    this.logger.log('Deleted all notification-related tables.');

    const channels = await this.seedChannels();
    this.logger.log('Channels seeded successfully.');

    await this.seedUserContactInfo();
    this.logger.log('User contact info seeded successfully.');

    await this.seedUserDeviceInfo();
    this.logger.log('User device info seeded successfully.');

    const templates = await this.seedUserTemplates();
    this.logger.log('User-specific templates seeded successfully.');

    await this.seedTemplateChannels(templates, channels);
    this.logger.log('Template → Channel relations seeded successfully.');

    this.logger.log('Notification seed process completed.');
    return 'Notification seed executed successfully!';
  }

  /* ------------------------------------------------------------------------ */
  /*                                DELETE TABLES                              */
  /* ------------------------------------------------------------------------ */

  private async deleteTables() {
    await this.eventRepo.deleteAll();
    await this.templateChannelRepo.deleteAll();
    await this.templateRepo.deleteAll();
    await this.channelRepo.deleteAll();
    await this.contactRepo.deleteAll();
    await this.deviceRepo.deleteAll();
  }

  /* ------------------------------------------------------------------------ */
  /*                                 SEEDERS                                   */
  /* ------------------------------------------------------------------------ */

  private async seedChannels(): Promise<ChannelEntity[]> {
    const models = this.channelRepo.create(SEED_CHANNELS);
    return this.channelRepo.save(models);
  }

  private async seedUserContactInfo(): Promise<UserContactInfoEntity[]> {
    const models = this.contactRepo.create(SEED_USER_CONTACT_INFO);
    return this.contactRepo.save(models);
  }

  private async seedUserDeviceInfo(): Promise<UserDeviceInfoEntity[]> {
    const models = this.deviceRepo.create(SEED_USER_DEVICE_INFO);
    return this.deviceRepo.save(models);
  }

  private async seedUserTemplates(): Promise<NotificationTemplateEntity[]> {
    const models = this.templateRepo.create(SEED_NOTIFICATION_TEMPLATES);
    return this.templateRepo.save(models);
  }

  private async seedTemplateChannels(
    templates: NotificationTemplateEntity[],
    channels: ChannelEntity[],
  ): Promise<NotificationTemplateChannelEntity[]> {
    const templateMap = new Map(templates.map((t) => [t.id, t]));
    const channelMap = new Map(channels.map((c) => [c.id, c]));

    const models = SEED_NOTIFICATION_TEMPLATE_CHANNELS.map((rel) => {
      const template = templateMap.get(rel.templateId);
      const channel = channelMap.get(rel.channelId);

      if (!template) {
        throw new Error(
          `Template not found for id ${rel.templateId} (template-channel seed)`,
        );
      }
      if (!channel) {
        throw new Error(
          `Channel not found for id ${rel.channelId} (template-channel seed)`,
        );
      }

      return this.templateChannelRepo.create({
        id: rel.id,
        notificationTemplate: template,
        channel,
        enabled: rel.enabled,
      });
    });

    return this.templateChannelRepo.save(models);
  }
}

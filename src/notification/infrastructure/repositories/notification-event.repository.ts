import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, MoreThanOrEqual } from 'typeorm';
import { NotificationEventEntity } from '../../domain/entities/notification-event.entity';
import { NotificationEventState } from '../../domain/enums/notification-event.enum';
import { NotificationTemplateEntity } from '../../domain/entities/notification-template.entity';
import { ChannelEntity } from '../../domain/entities/channel.entity';

@Injectable()
export class NotificationEventRepository {
  constructor(
    @InjectRepository(NotificationEventEntity)
    private readonly eventRepo: Repository<NotificationEventEntity>,

    @InjectRepository(ChannelEntity)
    private readonly channelRepo: Repository<ChannelEntity>,
  ) {}

  async createEvents(params: {
    template: NotificationTemplateEntity;
    userId: string;
    channelIds: string[];
    dedupKeys: string[];
    origin?: string;
    triggeredById?: string;
  }): Promise<NotificationEventEntity[]> {
    const { template, userId, channelIds, dedupKeys, origin, triggeredById } =
      params;

    const channels = await this.channelRepo.find({
      where: { id: In(channelIds) },
    });
    const records = channels.map((channel, index) =>
      this.eventRepo.create({
        template,
        userId,
        channel,
        dedupKey: dedupKeys[index],
        state: NotificationEventState.PENDING,
        triggeredById,
        origin,
      }),
    );

    return this.eventRepo.save(records);
  }

  async findRecentByDedupKey(
    dedupKey: string,
    windowMinutes: number,
  ): Promise<NotificationEventEntity | null> {
    const now = new Date();
    const sinceDate = new Date(now.getTime() - windowMinutes * 60 * 1000);

    return this.eventRepo.findOne({
      where: {
        dedupKey,
        createdAt: MoreThanOrEqual(sinceDate),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async markSuccess(
    eventId: string,
    providerMessageId?: string,
  ): Promise<void> {
    await this.eventRepo.update(eventId, {
      state: NotificationEventState.SUCCESS,
      providerMessageId,
    });
  }

  async markFailure(eventId: string, errorMessage: string): Promise<void> {
    await this.eventRepo.update(eventId, {
      state: NotificationEventState.FAILED,
      providerMessageId: errorMessage,
    });
  }
}

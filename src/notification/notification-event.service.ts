import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';

import { NotificationEventEntity } from './domain/entities/notification-event.entity';
import { GetUserEventsQueryDto } from './infrastructure/dtos/get-user-events.dto';

@Injectable()
export class NotificationEventService {
  constructor(
    @InjectRepository(NotificationEventEntity)
    private readonly eventRepo: Repository<NotificationEventEntity>,
  ) {}

  async getUserEvents(query: GetUserEventsQueryDto) {
    const { userId, state, page = 1, limit = 20 } = query;

    const where: FindOptionsWhere<NotificationEventEntity> = { userId };

    if (state) {
      where.state = state;
    }

    const [events, total] = await this.eventRepo.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      take: limit,
      skip: (page - 1) * limit,
    });

    return {
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      data: events,
    };
  }

  async getEventById(eventId: string): Promise<NotificationEventEntity> {
    const event = await this.eventRepo.findOne({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException(`Notification event ${eventId} not found`);
    }

    return event;
  }
}

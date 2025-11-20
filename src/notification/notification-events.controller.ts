import { Controller } from '@nestjs/common';
import { NotificationEventsService } from './notification-events.service';

@Controller('notification-event')
export class NotificationEventController {
  constructor(
    private readonly notificationEventsService: NotificationEventsService,
  ) {}
}

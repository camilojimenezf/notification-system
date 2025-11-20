import { Controller, Get, Query, Param, ParseUUIDPipe } from '@nestjs/common';

import { NotificationEventService } from './notification-event.service';
import { GetUserEventsQueryDto } from './infrastructure/dtos/get-user-events.dto';

@Controller('notification-events')
export class NotificationEventController {
  constructor(private readonly service: NotificationEventService) {}

  @Get('user')
  getEventsForUser(@Query() query: GetUserEventsQueryDto) {
    return this.service.getUserEvents(query);
  }

  @Get(':id')
  getEventById(@Param('id', ParseUUIDPipe) id: string) {
    return this.service.getEventById(id);
  }
}

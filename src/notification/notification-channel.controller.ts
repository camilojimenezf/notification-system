import { Controller, Post, Delete, Body } from '@nestjs/common';

import { NotificationChannelService } from './notification-channel.service';
import { CreateChannelDto } from './infrastructure/dtos/create-channel.dto';
import { AddChannelToTemplateDto } from './infrastructure/dtos/add-channel-to-template.dto';
import { RemoveChannelFromTemplateDto } from './infrastructure/dtos/remove-channel-from-template.dto';

@Controller('notification-channel')
export class NotificationChannelController {
  constructor(private readonly service: NotificationChannelService) {}

  @Post('channel')
  createChannel(@Body() dto: CreateChannelDto) {
    return this.service.createChannel(dto);
  }

  @Post('template/add')
  addChannelToTemplate(@Body() dto: AddChannelToTemplateDto) {
    return this.service.addChannelToTemplate(dto);
  }

  @Delete('template/remove')
  removeChannelFromTemplate(@Body() dto: RemoveChannelFromTemplateDto) {
    return this.service.removeChannelFromTemplate(dto);
  }
}

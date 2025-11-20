import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ChannelEntity } from './domain/entities/channel.entity';
import { NotificationTemplateEntity } from './domain/entities/notification-template.entity';
import { NotificationTemplateChannelEntity } from './domain/entities/notification-template-channel.entity';

import { CreateChannelDto } from './infrastructure/dtos/create-channel.dto';
import { AddChannelToTemplateDto } from './infrastructure/dtos/add-channel-to-template.dto';
import { RemoveChannelFromTemplateDto } from './infrastructure/dtos/remove-channel-from-template.dto';

@Injectable()
export class NotificationChannelService {
  constructor(
    @InjectRepository(ChannelEntity)
    private readonly channelRepo: Repository<ChannelEntity>,

    @InjectRepository(NotificationTemplateEntity)
    private readonly templateRepo: Repository<NotificationTemplateEntity>,

    @InjectRepository(NotificationTemplateChannelEntity)
    private readonly templateChannelRepo: Repository<NotificationTemplateChannelEntity>,
  ) {}

  async createChannel(dto: CreateChannelDto): Promise<ChannelEntity> {
    const channel = this.channelRepo.create({
      name: dto.name,
      type: dto.type,
      active: dto.active,
    });

    return this.channelRepo.save(channel);
  }

  async addChannelToTemplate(
    dto: AddChannelToTemplateDto,
  ): Promise<NotificationTemplateChannelEntity> {
    const template = await this.templateRepo.findOne({
      where: { id: dto.templateId },
    });

    if (!template) {
      throw new NotFoundException(`Template ${dto.templateId} not found`);
    }

    const channel = await this.channelRepo.findOne({
      where: { id: dto.channelId },
    });

    if (!channel) {
      throw new NotFoundException(`Channel ${dto.channelId} not found`);
    }

    const existing = await this.templateChannelRepo.findOne({
      where: {
        notificationTemplate: { id: dto.templateId },
        channel: { id: dto.channelId },
      },
    });

    if (existing) {
      existing.enabled = dto.enabled;
      return this.templateChannelRepo.save(existing);
    }

    const relation = this.templateChannelRepo.create({
      notificationTemplate: template,
      channel,
      enabled: dto.enabled,
    });

    return this.templateChannelRepo.save(relation);
  }

  async removeChannelFromTemplate(
    dto: RemoveChannelFromTemplateDto,
  ): Promise<void> {
    const existing = await this.templateChannelRepo.findOne({
      where: {
        notificationTemplate: { id: dto.templateId },
        channel: { id: dto.channelId },
      },
    });

    if (!existing) {
      throw new NotFoundException(
        `TemplateChannel relation not found for template=${dto.templateId} channel=${dto.channelId}`,
      );
    }

    await this.templateChannelRepo.remove(existing);
  }
}

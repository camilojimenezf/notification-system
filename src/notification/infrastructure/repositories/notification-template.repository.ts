import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { NotificationTemplateEntity } from '../../domain/entities/notification-template.entity';
import { NotificationTemplateChannelEntity } from '../../domain/entities/notification-template-channel.entity';
import { ChannelEntity } from '../../domain/entities/channel.entity';
import { ChannelType } from '../../domain/enums/channel.enum';

@Injectable()
export class NotificationTemplateRepository {
  constructor(
    @InjectRepository(NotificationTemplateEntity)
    private readonly templateRepo: Repository<NotificationTemplateEntity>,

    @InjectRepository(NotificationTemplateChannelEntity)
    private readonly templateChannelRepo: Repository<NotificationTemplateChannelEntity>,

    @InjectRepository(ChannelEntity)
    private readonly channelRepo: Repository<ChannelEntity>,
  ) {}

  async findUserTemplate(
    templateName: string,
    userId: string,
  ): Promise<NotificationTemplateEntity | null> {
    return this.templateRepo.findOne({
      where: { name: templateName, userId, active: true },
      relations: ['channels', 'channels.channel'],
    });
  }

  async createDefaultUserTemplate(
    templateName: string,
    userId: string,
    defaultTitle: string,
    defaultMessage: string,
  ): Promise<NotificationTemplateEntity> {
    const newTemplate = this.templateRepo.create({
      name: templateName,
      title: defaultTitle,
      message: defaultMessage,
      userId,
      active: true,
    });

    const saved = await this.templateRepo.save(newTemplate);

    const emailChannel = await this.channelRepo.findOne({
      where: { type: ChannelType.EMAIL, active: true },
    });

    if (!emailChannel) {
      throw new Error(
        'Email channel not found in DB. Seed your channels table!',
      );
    }

    const templateChannel = this.templateChannelRepo.create({
      notificationTemplate: saved,
      channel: emailChannel,
      enabled: true,
    });

    await this.templateChannelRepo.save(templateChannel);

    return this.findTemplateById(saved.id);
  }

  async findTemplateById(id: string): Promise<NotificationTemplateEntity> {
    const template = await this.templateRepo.findOne({
      where: { id },
      relations: ['channels', 'channels.channel'],
    });

    if (!template) {
      throw new Error(`Template for id: ${id} not found`);
    }

    return template;
  }

  async findEnabledChannels(templateId: string): Promise<ChannelEntity[]> {
    const rows = await this.templateChannelRepo.find({
      where: {
        notificationTemplate: { id: templateId },
        enabled: true,
      },
      relations: ['channel'],
    });

    return rows.map((row) => row.channel);
  }
}

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { NotificationTemplateEntity } from './notification-template.entity';
import { ChannelEntity } from './channel.entity';

@Entity('notification_template_channels')
export class NotificationTemplateChannelEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(
    () => NotificationTemplateEntity,
    (template) => template.channels,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'notification_template_id' })
  notificationTemplate: NotificationTemplateEntity;

  @ManyToOne(() => ChannelEntity, { eager: true })
  @JoinColumn({ name: 'channel_id' })
  channel: ChannelEntity;

  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

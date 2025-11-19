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
import { NotificationEventState } from '../enums/notification-event.enum';

@Entity('notification_events')
export class NotificationEventEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => NotificationTemplateEntity, { eager: true })
  @JoinColumn({ name: 'notification_template_id' })
  template: NotificationTemplateEntity;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => ChannelEntity, { eager: true })
  @JoinColumn({ name: 'channel_id' })
  channel: ChannelEntity;

  @Column({ type: 'varchar', length: 255, nullable: true })
  triggeredById?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  origin?: string;

  @Column({
    type: 'enum',
    enum: NotificationEventState,
    default: NotificationEventState.PENDING,
  })
  state: NotificationEventState;

  @Column({ type: 'varchar', length: 512 })
  dedupKey: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  providerMessageId?: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}

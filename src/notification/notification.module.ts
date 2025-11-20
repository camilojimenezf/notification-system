import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';

import { SendGridEmailProvider } from './infrastructure/providers/sendgrid-email.provider';
import { EmailChannel } from './infrastructure/channels/email.channel';

import { ChannelAdapterFactory } from './factories/channel-adapter.factory';
import { NotificationTemplateEntity } from './domain/entities/notification-template.entity';
import { NotificationTemplateChannelEntity } from './domain/entities/notification-template-channel.entity';
import { ChannelEntity } from './domain/entities/channel.entity';
import { NotificationEventRepository } from './infrastructure/repositories/notification-event.repository';
import { NotificationTemplateRepository } from './infrastructure/repositories/notification-template.repository';
import { NotificationEventEntity } from './domain/entities/notification-event.entity';

import { env } from '../config/env';
import { UserModule } from '../user/user.module';
import { NotificationChannelController } from './notification-channel.controller';
import { NotificationChannelService } from './notification-channel.service';
import { NotificationEventController } from './notification-event.controller';
import { NotificationEventService } from './notification-event.service';
import { TestChannel } from './infrastructure/channels/test.channel';
import { TestChannelProvider } from './infrastructure/providers/test-channel.provider';

@Module({
  controllers: [
    NotificationController,
    NotificationChannelController,
    NotificationEventController,
  ],
  imports: [
    TypeOrmModule.forFeature([
      NotificationTemplateEntity,
      NotificationEventEntity,
      NotificationTemplateChannelEntity,
      ChannelEntity,
    ]),
    UserModule,
  ],
  providers: [
    NotificationService,
    NotificationChannelService,
    NotificationEventService,
    EmailChannel,
    TestChannel,
    NotificationEventRepository,
    NotificationTemplateRepository,
    {
      provide: SendGridEmailProvider,
      useFactory: () =>
        new SendGridEmailProvider({
          apiKey: env.SENDGRID_API_KEY,
          from: env.EMAIL_SENDER,
        }),
    },
    {
      provide: TestChannelProvider,
      useFactory: () => new TestChannelProvider(),
    },
    {
      provide: ChannelAdapterFactory,
      useFactory: (
        email: EmailChannel,
        test: TestChannel,
        // sms: SmsChannel,
        // slack: SlackChannel,
        // whatsapp: WhatsAppChannel,
        // apns: ApnsChannel,
        // fcm: FcmChannel,
      ) =>
        new ChannelAdapterFactory([
          email,
          test,
          // sms,
          // slack,
          // whatsapp,
          // apns,
          // fcm
        ]),
      inject: [
        EmailChannel,
        TestChannel,
        // SmsChannel,
        // SlackChannel,
        // WhatsAppChannel,
        // ApnsChannel,
        // FcmChannel,
      ],
    },
  ],
  exports: [TypeOrmModule, NotificationService],
})
export class NotificationModule {}

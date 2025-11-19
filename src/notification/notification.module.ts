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
import { UserService } from 'src/user/user.service';

@Module({
  controllers: [NotificationController],
  imports: [
    TypeOrmModule.forFeature([
      NotificationTemplateEntity,
      NotificationTemplateChannelEntity,
      ChannelEntity,
    ]),
    UserService,
  ],
  providers: [
    NotificationService,
    EmailChannel,
    {
      provide: SendGridEmailProvider,
      useFactory: () =>
        new SendGridEmailProvider({
          apiKey: process.env.SENDGRID_API_KEY!,
          from: 'no-reply@yourdomain.com',
        }),
    },

    {
      provide: ChannelAdapterFactory,
      useFactory: (
        email: EmailChannel,
        // sms: SmsChannel,
        // slack: SlackChannel,
        // whatsapp: WhatsAppChannel,
        // apns: ApnsChannel,
        // fcm: FcmChannel,
      ) =>
        new ChannelAdapterFactory([
          email,
          // sms,
          // slack,
          // whatsapp,
          // apns,
          // fcm
        ]),
      inject: [
        EmailChannel,
        // SmsChannel,
        // SlackChannel,
        // WhatsAppChannel,
        // ApnsChannel,
        // FcmChannel,
      ],
    },
  ],
})
export class NotificationModule {}

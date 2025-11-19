import { Injectable } from '@nestjs/common';
import { Channel } from '../../domain/abstract/channel.abstract';
import { NotificationPayload } from '../../domain/interfaces/notification-payload.interface';
import { ChannelType } from '../../domain/enums/channel.enum';
import { SendGridEmailProvider } from '../providers/sendgrid-email.provider';
import { UserContactInfoEntity } from '../../../user/entities/user-contact-info.entity';

@Injectable()
export class EmailChannel extends Channel {
  constructor(private readonly provider: SendGridEmailProvider) {
    super(ChannelType.EMAIL);
  }

  async send(user: UserContactInfoEntity, payload: NotificationPayload) {
    if (!user.email) {
      throw new Error(`User ${user.userId} has no email`);
    }

    await this.provider.send(user.email, payload.title, payload.body);
  }
}

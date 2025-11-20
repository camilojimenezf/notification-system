import { Injectable } from '@nestjs/common';

import { ChannelType } from '../../domain/enums/channel.enum';
import { Channel } from '../../domain/abstract/channel.abstract';
import { TestChannelProvider } from '../providers/test-channel.provider';
import { NotificationPayload } from '../../domain/interfaces/notification-payload.interface';
import { UserContactInfoEntity } from '../../../user/entities/user-contact-info.entity';

@Injectable()
export class TestChannel implements Channel {
  readonly type = ChannelType.TEST;

  constructor(private provider: TestChannelProvider) {}

  async send(user: UserContactInfoEntity, payload: NotificationPayload) {
    return this.provider.send(user.email, payload.title, payload.body);
  }
}

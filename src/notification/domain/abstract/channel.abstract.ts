import { ChannelType } from '../enums/channel.enum';
import { NotificationPayload } from '../interfaces/notification-payload.interface';
import { UserDeviceInfo } from '../../../user/entities/user-device-info.interface';
import { UserContactInfo } from '../../../user/entities/user-contact-info.interface';

export abstract class Channel {
  readonly type: ChannelType;

  constructor(type: ChannelType) {
    this.type = type;
  }

  abstract send(
    userId: UserContactInfo | UserDeviceInfo,
    payload: NotificationPayload,
  ): Promise<void>;
}

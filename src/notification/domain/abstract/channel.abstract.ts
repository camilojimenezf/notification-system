import { ChannelType } from '../enums/channel.enum';
import { NotificationPayload } from '../interfaces/notification-payload.interface';
import { UserDeviceInfoEntity } from '../../../user/entities/user-device-info.entity';
import { UserContactInfoEntity } from '../../../user/entities/user-contact-info.entity';

export abstract class Channel {
  readonly type: ChannelType;

  constructor(type: ChannelType) {
    this.type = type;
  }

  abstract send(
    userOrDevices: UserContactInfoEntity | UserDeviceInfoEntity[],
    payload: NotificationPayload,
  ): Promise<void | string>;
}

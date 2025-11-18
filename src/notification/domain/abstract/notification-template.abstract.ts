import { ChannelType } from '../enums/channel.enum';
import { NotificationPayload } from '../interfaces/notification-payload.interface';

export abstract class NotificationTemplate<TContext = any> {
  abstract readonly templateName: string;
  readonly defaultChannels: ChannelType[] = [ChannelType.EMAIL];
  abstract buildPayload(context: TContext): NotificationPayload;
}

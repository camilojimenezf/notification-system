import { ChannelType } from '../enums/channel.enum';
import { NotificationPayload } from '../interfaces/notification-payload.interface';

export abstract class NotificationTemplate<TContext = any> {
  abstract readonly templateName: string;
  abstract readonly defaultTitle: string;
  abstract readonly defaultMessage: string;
  readonly defaultChannels: ChannelType[] = [ChannelType.EMAIL];
  abstract buildVariables(context: TContext): Record<string, any>;
  abstract buildPayload(context: TContext): NotificationPayload;
}

import { Injectable, Logger } from '@nestjs/common';
import { Channel } from '../domain/abstract/channel.abstract';
import { ChannelType } from '../domain/enums/channel.enum';

@Injectable()
export class ChannelAdapterFactory {
  private readonly logger = new Logger(ChannelAdapterFactory.name);
  private readonly registry = new Map<ChannelType, Channel>();

  constructor(channels: Channel[]) {
    channels.forEach((channel) => {
      this.registry.set(channel.type, channel);
      this.logger.log(`Registered channel: ${channel.type}`);
    });
  }

  get(channelType: ChannelType): Channel {
    const channel = this.registry.get(channelType);
    if (!channel) {
      throw new Error(`Channel adapter not found for type: ${channelType}`);
    }
    return channel;
  }
}

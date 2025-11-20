import { IsUUID } from 'class-validator';

export class RemoveChannelFromTemplateDto {
  @IsUUID()
  templateId: string;

  @IsUUID()
  channelId: string;
}

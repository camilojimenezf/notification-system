import { IsUUID, IsBoolean } from 'class-validator';

export class AddChannelToTemplateDto {
  @IsUUID()
  templateId: string;

  @IsUUID()
  channelId: string;

  @IsBoolean()
  enabled: boolean = true;
}

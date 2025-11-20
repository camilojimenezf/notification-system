import { IsEnum, IsString, IsBoolean, IsOptional } from 'class-validator';
import { ChannelType } from '../../domain/enums/channel.enum';

export class CreateChannelDto {
  @IsString()
  name: string;

  @IsEnum(ChannelType)
  type: ChannelType;

  @IsOptional()
  @IsBoolean()
  active?: boolean = true;
}

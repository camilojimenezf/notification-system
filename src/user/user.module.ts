import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { UserContactInfoEntity } from './entities/user-contact-info.entity';
import { UserDeviceInfoEntity } from './entities/user-device-info.entity';
import { UserContactInfoRepository } from './repositories/user-contact-info.repository';
import { UserDeviceInfoRepository } from './repositories/user-device-info.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserContactInfoEntity, UserDeviceInfoEntity]),
  ],
  controllers: [UserController],
  providers: [UserService, UserContactInfoRepository, UserDeviceInfoRepository],
  exports: [TypeOrmModule, UserService],
})
export class UserModule {}

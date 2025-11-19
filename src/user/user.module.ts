import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { UserContactInfoEntity } from './entities/user-contact-info.entity';
import { UserDeviceInfoEntity } from './entities/user-device-info.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserContactInfoEntity, UserDeviceInfoEntity]),
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}

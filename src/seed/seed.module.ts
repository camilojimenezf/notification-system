import { Module } from '@nestjs/common';
import { SeedService } from './seed.service';
import { SeedController } from './seed.controller';
import { UserModule } from '../user/user.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  controllers: [SeedController],
  providers: [SeedService],
  imports: [UserModule, NotificationModule],
})
export class SeedModule {}

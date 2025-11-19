import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserDeviceInfoEntity } from '../entities/user-device-info.entity';

@Injectable()
export class UserDeviceInfoRepository {
  constructor(
    @InjectRepository(UserDeviceInfoEntity)
    private readonly repo: Repository<UserDeviceInfoEntity>,
  ) {}

  async findAllForUser(userId: string): Promise<UserDeviceInfoEntity[]> {
    return this.repo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findLatestForUser(
    userId: string,
  ): Promise<UserDeviceInfoEntity | null> {
    return this.repo.findOne({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }
}

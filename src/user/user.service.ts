import { Injectable, NotFoundException } from '@nestjs/common';
import { UserContactInfoRepository } from './repositories/user-contact-info.repository';
import { UserDeviceInfoRepository } from './repositories/user-device-info.repository';

@Injectable()
export class UserService {
  constructor(
    private readonly contactRepo: UserContactInfoRepository,
    private readonly deviceRepo: UserDeviceInfoRepository,
  ) {}

  async getUserContactInfo(userId: string) {
    const info = await this.contactRepo.findByUserId(userId);

    if (!info) {
      throw new NotFoundException(
        `Contact info not found for userId=${userId}`,
      );
    }

    return info;
  }

  async getUserDevices(userId: string) {
    return this.deviceRepo.findAllForUser(userId);
  }

  async getUserNotificationProfile(userId: string) {
    const contact = await this.getUserContactInfo(userId);
    const devices = await this.getUserDevices(userId);

    return {
      contact,
      devices,
    };
  }
}

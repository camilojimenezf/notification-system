import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserContactInfoEntity } from '../entities/user-contact-info.entity';

@Injectable()
export class UserContactInfoRepository {
  constructor(
    @InjectRepository(UserContactInfoEntity)
    private readonly repo: Repository<UserContactInfoEntity>,
  ) {}

  async findByUserId(userId: string): Promise<UserContactInfoEntity | null> {
    return this.repo.findOne({ where: { userId } });
  }
}

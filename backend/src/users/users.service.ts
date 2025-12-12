import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['topics'],
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateSourcePage(
    userId: string,
    sourcePageId: string,
    sourcePageTitle: string,
  ): Promise<User> {
    const user = await this.findById(userId);
    user.sourcePageId = sourcePageId;
    user.sourcePageTitle = sourcePageTitle;
    return this.userRepository.save(user);
  }

  async getSourcePage(
    userId: string,
  ): Promise<{ pageId: string | null; pageTitle: string | null }> {
    const user = await this.findById(userId);
    return {
      pageId: user.sourcePageId,
      pageTitle: user.sourcePageTitle,
    };
  }
}

import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Topic } from '../entities/topic.entity';

export interface CreateTopicDto {
  name: string;
  notionPageId: string;
  notionPageTitle: string;
}

@Injectable()
export class TopicsService {
  constructor(
    @InjectRepository(Topic)
    private topicRepository: Repository<Topic>,
  ) {}

  async findByUserId(userId: string): Promise<Topic[]> {
    return this.topicRepository.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
  }

  async create(userId: string, dto: CreateTopicDto): Promise<Topic> {
    const topic = this.topicRepository.create({
      userId,
      name: dto.name,
      notionPageId: dto.notionPageId,
      notionPageTitle: dto.notionPageTitle,
    });
    return this.topicRepository.save(topic);
  }

  async update(
    topicId: string,
    userId: string,
    dto: Partial<CreateTopicDto>,
  ): Promise<Topic> {
    const topic = await this.topicRepository.findOne({
      where: { id: topicId, userId },
    });
    if (!topic) {
      throw new NotFoundException('Topic not found');
    }

    if (dto.name) topic.name = dto.name;
    if (dto.notionPageId) topic.notionPageId = dto.notionPageId;
    if (dto.notionPageTitle) topic.notionPageTitle = dto.notionPageTitle;

    return this.topicRepository.save(topic);
  }

  async delete(topicId: string, userId: string): Promise<void> {
    const result = await this.topicRepository.delete({
      id: topicId,
      userId,
    });
    if (result.affected === 0) {
      throw new NotFoundException('Topic not found');
    }
  }

  async getTopicMap(userId: string): Promise<Map<string, Topic>> {
    const topics = await this.findByUserId(userId);
    const map = new Map<string, Topic>();
    for (const topic of topics) {
      map.set(topic.name.toLowerCase(), topic);
    }
    return map;
  }
}

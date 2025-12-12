import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Query,
  Param,
} from '@nestjs/common';
import { TopicsService, CreateTopicDto } from './topics.service';

@Controller('topics')
export class TopicsController {
  constructor(private topicsService: TopicsService) {}

  @Get()
  async getTopics(@Query('userId') userId: string) {
    const topics = await this.topicsService.findByUserId(userId);
    return { topics };
  }

  @Post()
  async createTopic(
    @Query('userId') userId: string,
    @Body() body: CreateTopicDto,
  ) {
    const topic = await this.topicsService.create(userId, body);
    return { topic };
  }

  @Patch(':id')
  async updateTopic(
    @Param('id') topicId: string,
    @Query('userId') userId: string,
    @Body() body: Partial<CreateTopicDto>,
  ) {
    const topic = await this.topicsService.update(topicId, userId, body);
    return { topic };
  }

  @Delete(':id')
  async deleteTopic(
    @Param('id') topicId: string,
    @Query('userId') userId: string,
  ) {
    await this.topicsService.delete(topicId, userId);
    return { success: true };
  }
}

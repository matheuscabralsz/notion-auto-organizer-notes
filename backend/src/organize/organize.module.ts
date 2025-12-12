import { Module } from '@nestjs/common';
import { OrganizeService } from './organize.service';
import { OrganizeController } from './organize.controller';
import { NotionModule } from '../notion/notion.module';
import { ClaudeModule } from '../claude/claude.module';
import { UsersModule } from '../users/users.module';
import { TopicsModule } from '../topics/topics.module';

@Module({
  imports: [NotionModule, ClaudeModule, UsersModule, TopicsModule],
  controllers: [OrganizeController],
  providers: [OrganizeService],
})
export class OrganizeModule {}

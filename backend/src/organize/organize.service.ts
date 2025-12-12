import { Injectable, BadRequestException } from '@nestjs/common';
import { NotionService } from '../notion/notion.service';
import { ClaudeService, CategorizedContent } from '../claude/claude.service';
import { UsersService } from '../users/users.service';
import { TopicsService } from '../topics/topics.service';

export interface OrganizeResult {
  success: boolean;
  contentProcessed: number;
  topicsUpdated: string[];
  message: string;
}

@Injectable()
export class OrganizeService {
  constructor(
    private notionService: NotionService,
    private claudeService: ClaudeService,
    private usersService: UsersService,
    private topicsService: TopicsService,
  ) {}

  async organize(userId: string): Promise<OrganizeResult> {
    const user = await this.usersService.findById(userId);

    if (!user.sourcePageId) {
      throw new BadRequestException('No source page configured');
    }

    const topics = await this.topicsService.findByUserId(userId);
    if (topics.length === 0) {
      throw new BadRequestException('No topics configured');
    }

    const { blocks } = await this.notionService.getContentAfterSeparator(
      userId,
      user.sourcePageId,
    );

    if (blocks.length === 0) {
      return {
        success: true,
        contentProcessed: 0,
        topicsUpdated: [],
        message: 'No new content to organize',
      };
    }

    const textContent = this.notionService.extractTextFromBlocks(blocks);

    if (!textContent.trim()) {
      return {
        success: true,
        contentProcessed: 0,
        topicsUpdated: [],
        message: 'No text content found to organize',
      };
    }

    const topicNames = topics.map((t) => t.name);
    const categorizedContent = await this.claudeService.categorizeContent(
      textContent,
      topicNames,
    );

    if (categorizedContent.length === 0) {
      await this.notionService.appendSeparator(userId, user.sourcePageId);
      return {
        success: true,
        contentProcessed: blocks.length,
        topicsUpdated: [],
        message: 'Content processed but nothing matched configured topics',
      };
    }

    const topicMap = await this.topicsService.getTopicMap(userId);
    const updatedTopics = new Set<string>();

    for (const item of categorizedContent) {
      const topic = topicMap.get(item.topicName.toLowerCase());
      if (topic) {
        await this.appendToTopicPage(userId, topic.notionPageId, item);
        updatedTopics.add(topic.name);
      }
    }

    await this.notionService.appendSeparator(userId, user.sourcePageId);

    return {
      success: true,
      contentProcessed: blocks.length,
      topicsUpdated: Array.from(updatedTopics),
      message: `Successfully organized content into ${updatedTopics.size} topic(s)`,
    };
  }

  private async appendToTopicPage(
    userId: string,
    pageId: string,
    item: CategorizedContent,
  ): Promise<void> {
    const timestamp = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const headerBlock = {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [
          {
            type: 'text',
            text: {
              content: `── ${timestamp} ──`,
            },
            annotations: {
              italic: true,
              color: 'gray',
            },
          },
        ],
      },
    };

    const contentBlocks = this.notionService.convertTextToBlocks(item.content);

    const dividerBlock = {
      object: 'block',
      type: 'divider',
      divider: {},
    };

    await this.notionService.appendBlocks(userId, pageId, [
      headerBlock,
      ...contentBlocks,
      dividerBlock,
    ]);
  }

  async preview(userId: string): Promise<{
    blocks: object[];
    textContent: string;
    topicNames: string[];
  }> {
    const user = await this.usersService.findById(userId);

    if (!user.sourcePageId) {
      throw new BadRequestException('No source page configured');
    }

    const topics = await this.topicsService.findByUserId(userId);

    const { blocks } = await this.notionService.getContentAfterSeparator(
      userId,
      user.sourcePageId,
    );

    const textContent = this.notionService.extractTextFromBlocks(blocks);

    return {
      blocks,
      textContent,
      topicNames: topics.map((t) => t.name),
    };
  }
}

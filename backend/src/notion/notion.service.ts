import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios, { AxiosInstance } from 'axios';
import { User } from '../entities/user.entity';

export interface NotionPage {
  id: string;
  title: string;
  icon?: string;
}

export interface NotionBlock {
  id: string;
  type: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

const SEPARATOR_TEXT = '─── ✅ Organized ───';

@Injectable()
export class NotionService {
  private createClient(accessToken: string): AxiosInstance {
    return axios.create({
      baseURL: 'https://api.notion.com/v1',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
    });
  }

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async searchPages(userId: string): Promise<NotionPage[]> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const client = this.createClient(user.notionAccessToken);

    const response = await client.post('/search', {
      filter: {
        value: 'page',
        property: 'object',
      },
      sort: {
        direction: 'descending',
        timestamp: 'last_edited_time',
      },
    });

    return response.data.results.map((page: Record<string, unknown>) => ({
      id: page.id,
      title: this.extractPageTitle(page),
      icon: this.extractPageIcon(page),
    }));
  }

  private extractPageTitle(page: Record<string, unknown>): string {
    const properties = page.properties as Record<string, unknown>;
    if (!properties) return 'Untitled';

    const titleProp = Object.values(properties).find(
      (prop: unknown) =>
        (prop as Record<string, unknown>).type === 'title',
    ) as Record<string, unknown> | undefined;

    if (titleProp && Array.isArray(titleProp.title) && titleProp.title.length > 0) {
      return titleProp.title
        .map((t: Record<string, unknown>) => (t.plain_text as string) || '')
        .join('');
    }

    return 'Untitled';
  }

  private extractPageIcon(page: Record<string, unknown>): string | undefined {
    const icon = page.icon as Record<string, unknown> | undefined;
    if (!icon) return undefined;

    if (icon.type === 'emoji') {
      return icon.emoji as string;
    }
    return undefined;
  }

  async getBlockChildren(
    userId: string,
    blockId: string,
  ): Promise<NotionBlock[]> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const client = this.createClient(user.notionAccessToken);
    const blocks: NotionBlock[] = [];
    let cursor: string | undefined;

    do {
      const response = await client.get(`/blocks/${blockId}/children`, {
        params: cursor ? { start_cursor: cursor } : {},
      });

      blocks.push(...response.data.results);
      cursor = response.data.has_more ? response.data.next_cursor : undefined;
    } while (cursor);

    return blocks;
  }

  async getContentAfterSeparator(
    userId: string,
    pageId: string,
  ): Promise<{ blocks: NotionBlock[]; separatorIndex: number }> {
    const allBlocks = await this.getBlockChildren(userId, pageId);

    let separatorIndex = -1;
    for (let i = allBlocks.length - 1; i >= 0; i--) {
      const block = allBlocks[i];
      if (this.isSeparatorBlock(block)) {
        separatorIndex = i;
        break;
      }
    }

    if (separatorIndex === -1) {
      return { blocks: allBlocks, separatorIndex: -1 };
    }

    return {
      blocks: allBlocks.slice(separatorIndex + 1),
      separatorIndex,
    };
  }

  private isSeparatorBlock(block: NotionBlock): boolean {
    if (block.type === 'paragraph') {
      const richText = block.paragraph?.rich_text;
      if (Array.isArray(richText) && richText.length > 0) {
        const text = richText
          .map((t: Record<string, unknown>) => t.plain_text || '')
          .join('');
        return text.includes(SEPARATOR_TEXT) || text.includes('✅ Organized');
      }
    }
    if (block.type === 'divider') {
      return false;
    }
    return false;
  }

  async appendBlocks(
    userId: string,
    pageId: string,
    blocks: object[],
  ): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const client = this.createClient(user.notionAccessToken);

    await client.patch(`/blocks/${pageId}/children`, {
      children: blocks,
    });
  }

  async appendSeparator(userId: string, pageId: string): Promise<void> {
    const separatorBlock = {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [
          {
            type: 'text',
            text: {
              content: SEPARATOR_TEXT,
            },
            annotations: {
              bold: true,
              color: 'green',
            },
          },
        ],
      },
    };

    await this.appendBlocks(userId, pageId, [separatorBlock]);
  }

  extractTextFromBlocks(blocks: NotionBlock[]): string {
    const textParts: string[] = [];

    for (const block of blocks) {
      const text = this.extractTextFromBlock(block);
      if (text) {
        textParts.push(text);
      }
    }

    return textParts.join('\n');
  }

  private extractTextFromBlock(block: NotionBlock): string {
    const richTextTypes = [
      'paragraph',
      'heading_1',
      'heading_2',
      'heading_3',
      'bulleted_list_item',
      'numbered_list_item',
      'toggle',
      'quote',
      'callout',
    ];

    if (richTextTypes.includes(block.type)) {
      const richText = block[block.type]?.rich_text;
      if (Array.isArray(richText)) {
        return richText
          .map((t: Record<string, unknown>) => t.plain_text || '')
          .join('');
      }
    }

    if (block.type === 'to_do') {
      const richText = block.to_do?.rich_text;
      const checked = block.to_do?.checked ? '[x]' : '[ ]';
      if (Array.isArray(richText)) {
        const text = richText
          .map((t: Record<string, unknown>) => t.plain_text || '')
          .join('');
        return `${checked} ${text}`;
      }
    }

    if (block.type === 'code') {
      const richText = block.code?.rich_text;
      const language = block.code?.language || '';
      if (Array.isArray(richText)) {
        const code = richText
          .map((t: Record<string, unknown>) => t.plain_text || '')
          .join('');
        return `\`\`\`${language}\n${code}\n\`\`\``;
      }
    }

    return '';
  }

  convertTextToBlocks(text: string): object[] {
    const lines = text.split('\n').filter((line) => line.trim());
    const blocks: object[] = [];

    for (const line of lines) {
      if (line.startsWith('```')) {
        continue;
      }

      if (line.startsWith('# ')) {
        blocks.push({
          object: 'block',
          type: 'heading_1',
          heading_1: {
            rich_text: [{ type: 'text', text: { content: line.slice(2) } }],
          },
        });
      } else if (line.startsWith('## ')) {
        blocks.push({
          object: 'block',
          type: 'heading_2',
          heading_2: {
            rich_text: [{ type: 'text', text: { content: line.slice(3) } }],
          },
        });
      } else if (line.startsWith('### ')) {
        blocks.push({
          object: 'block',
          type: 'heading_3',
          heading_3: {
            rich_text: [{ type: 'text', text: { content: line.slice(4) } }],
          },
        });
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        blocks.push({
          object: 'block',
          type: 'bulleted_list_item',
          bulleted_list_item: {
            rich_text: [{ type: 'text', text: { content: line.slice(2) } }],
          },
        });
      } else if (/^\d+\.\s/.test(line)) {
        const content = line.replace(/^\d+\.\s/, '');
        blocks.push({
          object: 'block',
          type: 'numbered_list_item',
          numbered_list_item: {
            rich_text: [{ type: 'text', text: { content } }],
          },
        });
      } else {
        blocks.push({
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [{ type: 'text', text: { content: line } }],
          },
        });
      }
    }

    return blocks;
  }
}

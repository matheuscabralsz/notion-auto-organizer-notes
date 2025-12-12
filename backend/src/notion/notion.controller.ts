import { Controller, Get, Query } from '@nestjs/common';
import { NotionService } from './notion.service';

@Controller('notion')
export class NotionController {
  constructor(private notionService: NotionService) {}

  @Get('pages')
  async searchPages(@Query('userId') userId: string) {
    const pages = await this.notionService.searchPages(userId);
    return { pages };
  }

  @Get('blocks')
  async getBlocks(
    @Query('userId') userId: string,
    @Query('pageId') pageId: string,
  ) {
    const blocks = await this.notionService.getBlockChildren(userId, pageId);
    return { blocks };
  }
}

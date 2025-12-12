import { Controller, Post, Get, Query } from '@nestjs/common';
import { OrganizeService } from './organize.service';

@Controller('organize')
export class OrganizeController {
  constructor(private organizeService: OrganizeService) {}

  @Post()
  async organize(@Query('userId') userId: string) {
    const result = await this.organizeService.organize(userId);
    return result;
  }

  @Get('preview')
  async preview(@Query('userId') userId: string) {
    const result = await this.organizeService.preview(userId);
    return result;
  }
}

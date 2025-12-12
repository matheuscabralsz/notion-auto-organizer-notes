import { Controller, Get, Patch, Body, Query } from '@nestjs/common';
import { UsersService } from './users.service';

class UpdateSourcePageDto {
  sourcePageId: string;
  sourcePageTitle: string;
}

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('source-page')
  async getSourcePage(@Query('userId') userId: string) {
    return this.usersService.getSourcePage(userId);
  }

  @Patch('source-page')
  async updateSourcePage(
    @Query('userId') userId: string,
    @Body() body: UpdateSourcePageDto,
  ) {
    const user = await this.usersService.updateSourcePage(
      userId,
      body.sourcePageId,
      body.sourcePageTitle,
    );
    return {
      sourcePageId: user.sourcePageId,
      sourcePageTitle: user.sourcePageTitle,
    };
  }
}

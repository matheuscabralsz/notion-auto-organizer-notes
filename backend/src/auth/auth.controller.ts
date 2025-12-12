import { Controller, Get, Query, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private configService: ConfigService,
  ) {}

  @Get('notion')
  getAuthUrl(): { url: string } {
    return { url: this.authService.getAuthorizationUrl() };
  }

  @Get('notion/callback')
  async handleCallback(
    @Query('code') code: string,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const user = await this.authService.handleCallback(code);
      const frontendUrl = this.configService.get<string>('FRONTEND_URL');
      res.redirect(`${frontendUrl}/dashboard?userId=${user.id}`);
    } catch (error) {
      const frontendUrl = this.configService.get<string>('FRONTEND_URL');
      res.redirect(`${frontendUrl}/error?message=Authentication failed`);
    }
  }

  @Get('me')
  async getCurrentUser(@Query('userId') userId: string) {
    const user = await this.authService.getUserById(userId);
    if (!user) {
      return { user: null };
    }
    return {
      user: {
        id: user.id,
        workspaceName: user.notionWorkspaceName,
        sourcePageId: user.sourcePageId,
        sourcePageTitle: user.sourcePageTitle,
        topics: user.topics,
      },
    };
  }
}

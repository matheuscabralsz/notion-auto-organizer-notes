import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';
import { User } from '../entities/user.entity';

interface NotionOAuthResponse {
  access_token: string;
  token_type: string;
  bot_id: string;
  workspace_name: string;
  workspace_icon: string;
  workspace_id: string;
  owner: {
    type: string;
    user: {
      id: string;
      name: string;
      avatar_url: string;
      type: string;
      person: {
        email: string;
      };
    };
  };
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
  ) {}

  getAuthorizationUrl(): string {
    const clientId = this.configService.get<string>('NOTION_CLIENT_ID');
    const redirectUri = this.configService.get<string>('NOTION_REDIRECT_URI');

    const params = new URLSearchParams({
      client_id: clientId || '',
      response_type: 'code',
      owner: 'user',
      redirect_uri: redirectUri || '',
    });

    return `https://api.notion.com/v1/oauth/authorize?${params.toString()}`;
  }

  async handleCallback(code: string): Promise<User> {
    const clientId = this.configService.get<string>('NOTION_CLIENT_ID');
    const clientSecret = this.configService.get<string>('NOTION_CLIENT_SECRET');
    const redirectUri = this.configService.get<string>('NOTION_REDIRECT_URI');

    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString(
      'base64',
    );

    try {
      const response = await axios.post<NotionOAuthResponse>(
        'https://api.notion.com/v1/oauth/token',
        {
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
        },
        {
          headers: {
            Authorization: `Basic ${credentials}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const { access_token, workspace_name, owner } = response.data;
      const notionUserId = owner.user.id;

      let user = await this.userRepository.findOne({
        where: { notionUserId },
      });

      if (user) {
        user.notionAccessToken = access_token;
        user.notionWorkspaceName = workspace_name;
      } else {
        user = this.userRepository.create({
          notionUserId,
          notionAccessToken: access_token,
          notionWorkspaceName: workspace_name,
        });
      }

      return this.userRepository.save(user);
    } catch (error) {
      console.error('OAuth error:', error);
      throw new UnauthorizedException('Failed to authenticate with Notion');
    }
  }

  async getUserById(userId: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id: userId },
      relations: ['topics'],
    });
  }

  async validateUser(userId: string): Promise<User> {
    const user = await this.getUserById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }
}

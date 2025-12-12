import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { NotionModule } from './notion/notion.module';
import { ClaudeModule } from './claude/claude.module';
import { OrganizeModule } from './organize/organize.module';
import { UsersModule } from './users/users.module';
import { TopicsModule } from './topics/topics.module';
import { User } from './entities/user.entity';
import { Topic } from './entities/topic.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 5432),
        username: configService.get('DB_USERNAME', 'postgres'),
        password: configService.get('DB_PASSWORD', 'postgres'),
        database: configService.get('DB_DATABASE', 'notion_organizer'),
        entities: [User, Topic],
        synchronize: configService.get('NODE_ENV') !== 'production',
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    NotionModule,
    ClaudeModule,
    OrganizeModule,
    UsersModule,
    TopicsModule,
  ],
})
export class AppModule {}

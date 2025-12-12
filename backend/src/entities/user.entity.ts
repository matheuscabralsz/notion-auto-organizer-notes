import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Topic } from './topic.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'notion_user_id', unique: true })
  notionUserId: string;

  @Column({ name: 'notion_access_token' })
  notionAccessToken: string;

  @Column({ name: 'notion_workspace_name', nullable: true })
  notionWorkspaceName: string;

  @Column({ name: 'source_page_id', nullable: true })
  sourcePageId: string;

  @Column({ name: 'source_page_title', nullable: true })
  sourcePageTitle: string;

  @OneToMany(() => Topic, (topic) => topic.user)
  topics: Topic[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}

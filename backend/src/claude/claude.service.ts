import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

export interface CategorizedContent {
  topicName: string;
  content: string;
}

@Injectable()
export class ClaudeService {
  private client: Anthropic;

  constructor(private configService: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.configService.get<string>('ANTHROPIC_API_KEY'),
    });
  }

  async categorizeContent(
    content: string,
    topics: string[],
  ): Promise<CategorizedContent[]> {
    if (!content.trim()) {
      return [];
    }

    const topicsList = topics.join(', ');

    const prompt = `You are a content categorizer. Your task is to analyze the following notes and categorize each piece of information into the appropriate topic.

Available topics: ${topicsList}

Notes to categorize:
${content}

Instructions:
1. Read through all the notes carefully
2. For each distinct piece of information, determine which topic it belongs to
3. If content doesn't fit any topic, skip it
4. Group related content under the same topic
5. Preserve the original text as much as possible

Respond in the following JSON format only (no markdown, no code blocks, just raw JSON):
{
  "categorized": [
    {
      "topicName": "TopicName",
      "content": "The relevant content for this topic"
    }
  ]
}

If no content matches any topic, respond with:
{"categorized": []}`;

    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const textContent = response.content.find((block) => block.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      return [];
    }

    try {
      const parsed = JSON.parse(textContent.text);
      return parsed.categorized || [];
    } catch (error) {
      console.error('Failed to parse Claude response:', error);
      console.error('Response was:', textContent.text);
      return [];
    }
  }
}

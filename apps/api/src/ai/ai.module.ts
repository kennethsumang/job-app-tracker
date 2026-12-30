import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import type { EnvConfig } from '../config/env.validation';
import { AI_OPENAI_CLIENT, AiService } from './ai.service';
import { AiUsageListener } from './ai-usage.listener';

@Module({
  providers: [
    {
      provide: AI_OPENAI_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvConfig, true>) => {
        const baseURL = config.get('AI_BASE_URL', { infer: true });
        return new OpenAI({
          ...(baseURL ? { baseURL } : {}),
          apiKey: config.get('AI_API_KEY', { infer: true }),
          timeout: 60_000,
        });
      },
    },
    AiService,
    AiUsageListener,
  ],
  exports: [AiService],
})
export class AiModule {}

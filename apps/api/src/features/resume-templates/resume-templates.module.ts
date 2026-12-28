import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import type { EnvConfig } from '../../config/env.validation';
import { AI_OPENAI_CLIENT, ResumeRatingService } from './resume-rating.service';
import { ResumeTemplatesController } from './resume-templates.controller';
import { ResumeTemplatesService } from './resume-templates.service';

@Module({
  controllers: [ResumeTemplatesController],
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
    ResumeRatingService,
    ResumeTemplatesService,
  ],
})
export class ResumeTemplatesModule {}

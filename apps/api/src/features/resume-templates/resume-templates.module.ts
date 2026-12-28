import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import type { EnvConfig } from '../../config/env.validation';
import { LLAMA_OPENAI_CLIENT, ResumeRatingService } from './resume-rating.service';
import { ResumeTemplatesController } from './resume-templates.controller';
import { ResumeTemplatesService } from './resume-templates.service';

@Module({
  controllers: [ResumeTemplatesController],
  providers: [
    {
      provide: LLAMA_OPENAI_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvConfig, true>) =>
        new OpenAI({
          baseURL: config.get('LLAMA_BASE_URL', { infer: true }),
          apiKey: config.get('LLAMA_API_KEY', { infer: true }),
          timeout: 60_000,
        }),
    },
    ResumeRatingService,
    ResumeTemplatesService,
  ],
})
export class ResumeTemplatesModule {}

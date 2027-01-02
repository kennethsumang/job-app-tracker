import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { type EnvConfig, normalizeAiBaseUrl } from '../config/env.validation';
import { AI_OPENAI_CLIENT, AiService } from './ai.service';
import { AiUsageListener } from './ai-usage.listener';

@Module({
  providers: [
    {
      provide: AI_OPENAI_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvConfig, true>): OpenAI | null => {
        const aiServicesEnabled = config.get('AI_SERVICES_ENABLED', { infer: true });
        if (!aiServicesEnabled) {
          return null;
        }

        const rawBaseUrl = config.get('AI_BASE_URL', { infer: true })?.trim();
        if (!rawBaseUrl) {
          throw new Error('Environment variable "AI_BASE_URL" is required when AI_SERVICES_ENABLED is "true".');
        }

        return new OpenAI({
          baseURL: normalizeAiBaseUrl(rawBaseUrl),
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

import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { Test } from '@nestjs/testing';
import OpenAI from 'openai';
import { validateEnv } from '../config/env.validation';
import { DrizzleModule } from '../db/drizzle.module';
import { DrizzleService } from '../db/drizzle.service';
import { AiModule } from './ai.module';
import { AI_OPENAI_CLIENT } from './ai.service';

describe('AiModule', () => {
  const originalEnv = process.env;

  const baseEnv = {
    DATABASE_URL: 'postgres://user:pass@localhost:5432/test',
    BETTER_AUTH_SECRET: 'a-very-long-test-secret-with-at-least-32-chars',
    GOOGLE_CLIENT_ID: 'test-google-client-id',
    GOOGLE_CLIENT_SECRET: 'test-google-client-secret',
  };

  afterEach(() => {
    process.env = originalEnv;
  });

  async function compileAiModule(envOverrides: Record<string, string | undefined>, withValidate = true) {
    process.env = {
      ...originalEnv,
      ...baseEnv,
      AI_SERVICES_ENABLED: undefined,
      AI_PROVIDER: undefined,
      AI_BASE_URL: undefined,
      AI_MODEL_NAME: undefined,
      AI_API_KEY: undefined,
      ...envOverrides,
    };

    return Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          ...(withValidate ? { validate: validateEnv } : {}),
        }),
        EventEmitterModule.forRoot(),
        DrizzleModule,
        AiModule,
      ],
    })
      .overrideProvider(DrizzleService)
      .useValue({ db: {} })
      .compile();
  }

  it('does not initialize an OpenAI client when AI_SERVICES_ENABLED is false', async () => {
    const module = await compileAiModule({ AI_SERVICES_ENABLED: 'false' });
    try {
      expect(module.get<OpenAI | null>(AI_OPENAI_CLIENT)).toBeNull();
    } finally {
      await module.close();
    }
  });

  it('initializes OpenAI with normalized explicit AI_BASE_URL when AI_SERVICES_ENABLED is true', async () => {
    const module = await compileAiModule({
      AI_SERVICES_ENABLED: 'true',
      AI_BASE_URL: 'https://opencode.ai/zen/v1/chat/completions',
      AI_API_KEY: 'test-key',
    });

    try {
      const client = module.get<OpenAI | null>(AI_OPENAI_CLIENT);
      expect(client).toBeInstanceOf(OpenAI);
      expect(client?.baseURL).toBe('https://opencode.ai/zen/v1');
    } finally {
      await module.close();
    }
  });

  it('fails to initialize when AI_SERVICES_ENABLED is true and AI_BASE_URL is missing', async () => {
    await expect(
      compileAiModule({
        AI_SERVICES_ENABLED: 'true',
        AI_PROVIDER: 'openai',
        AI_API_KEY: 'test-key',
      }),
    ).rejects.toThrow(/AI_BASE_URL/);
  });
});

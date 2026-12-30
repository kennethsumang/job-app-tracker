import { Test, TestingModule } from '@nestjs/testing';
import type { ChatCompletion } from 'openai/resources/chat/completions';
import { DrizzleService } from '../db/drizzle.service';
import { aiUsageLogs } from '../db/schema';
import { AiUsageListener } from './ai-usage.listener';

describe('AiUsageListener', () => {
  let listener: AiUsageListener;
  let mockDb: { insert: jest.Mock; values: jest.Mock };

  beforeEach(async () => {
    mockDb = {
      insert: jest.fn().mockReturnThis(),
      values: jest.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiUsageListener,
        {
          provide: DrizzleService,
          useValue: { db: mockDb },
        },
      ],
    }).compile();

    listener = module.get(AiUsageListener);
  });

  it('persists parsed AI usage statistics to ai_usage_logs', async () => {
    const response = {
      id: 'chatcmpl-abc',
      model: 'gpt-4o-mini',
      choices: [{ finish_reason: 'stop', index: 0, message: { role: 'assistant', content: '{}' } }],
      usage: {
        prompt_tokens: 300,
        completion_tokens: 90,
        total_tokens: 390,
        prompt_tokens_details: { cached_tokens: 100 },
      },
    } as unknown as ChatCompletion;

    await listener.handleAiCompletion({
      userId: 'user-1',
      feature: 'resume_rating',
      provider: 'openai',
      requestedModel: 'gpt-4o-mini',
      durationMs: 850,
      status: 'SUCCESS',
      response,
    });

    expect(mockDb.insert).toHaveBeenCalledWith(aiUsageLogs);
    expect(mockDb.values).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-1',
        feature: 'resume_rating',
        provider: 'openai',
        model: 'gpt-4o-mini',
        inputTokens: 300,
        outputTokens: 90,
        totalTokens: 390,
        cacheHitTokens: 100,
        cacheMissTokens: 200,
        status: 'SUCCESS',
      }),
    );
  });

  it('swallows database errors so usage logging never breaks callers', async () => {
    mockDb.values.mockRejectedValueOnce(new Error('DB write failed'));

    await expect(
      listener.handleAiCompletion({
        userId: 'user-1',
        feature: 'resume_rating',
        provider: 'llama.cpp',
        requestedModel: 'Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M',
        durationMs: 120,
        status: 'ERROR',
      }),
    ).resolves.toBeUndefined();
  });
});

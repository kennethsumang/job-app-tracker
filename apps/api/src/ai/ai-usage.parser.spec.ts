import type { ChatCompletion } from 'openai/resources/chat/completions';
import { parseAiUsageFromEvent, resolveAiProvider } from './ai-usage.parser';

describe('ai-usage.parser', () => {
  describe('resolveAiProvider', () => {
    it('prefers explicit provider override when provided', () => {
      expect(resolveAiProvider('http://localhost:8080/v1', 'Custom-Proxy')).toBe('custom-proxy');
    });

    it('returns unknown when baseUrl is omitted', () => {
      expect(resolveAiProvider(undefined)).toBe('unknown');
    });

    it.each([
      ['https://api.openai.com/v1', 'openai'],
      ['http://localhost:8080/v1', 'llama.cpp'],
      ['http://llama:8080/v1', 'llama.cpp'],
      ['https://openrouter.ai/api/v1', 'openrouter'],
      ['https://opencode.ai/zen/v1', 'opencode'],
      ['https://generativelanguage.googleapis.com/v1beta/openai', 'google'],
      ['https://api.deepseek.com/v1', 'deepseek'],
    ])('resolves %s to %s', (url, expected) => {
      expect(resolveAiProvider(url)).toBe(expected);
    });
  });

  describe('parseAiUsageFromEvent', () => {
    it('extracts OpenAI token counts, cache hit/miss, reasoning tokens, and metadata', () => {
      const response = {
        id: 'chatcmpl-123',
        model: 'gpt-5-mini-2026',
        choices: [{ finish_reason: 'stop', index: 0, message: { role: 'assistant', content: '{}' } }],
        usage: {
          prompt_tokens: 1000,
          completion_tokens: 250,
          total_tokens: 1250,
          prompt_tokens_details: { cached_tokens: 400 },
          completion_tokens_details: { reasoning_tokens: 120 },
        },
      } as unknown as ChatCompletion;

      expect(
        parseAiUsageFromEvent({
          userId: 'user-1',
          feature: 'resume_rating',
          provider: 'openai',
          requestedModel: 'gpt-5-mini',
          durationMs: 1420,
          status: 'SUCCESS',
          response,
        }),
      ).toEqual({
        userId: 'user-1',
        feature: 'resume_rating',
        provider: 'openai',
        model: 'gpt-5-mini-2026',
        responseId: 'chatcmpl-123',
        status: 'SUCCESS',
        finishReason: 'stop',
        inputTokens: 1000,
        outputTokens: 250,
        totalTokens: 1250,
        cacheHitTokens: 400,
        cacheMissTokens: 600,
        reasoningTokens: 120,
        durationMs: 1420,
      });
    });

    it('extracts llama.cpp timings.cache_n when prompt_tokens_details is absent', () => {
      const response = {
        id: 'chatcmpl-local',
        model: 'Qwen2.5-3B-Instruct',
        choices: [{ finish_reason: 'stop', index: 0, message: { role: 'assistant', content: '{}' } }],
        usage: {
          prompt_tokens: 500,
          completion_tokens: 80,
          total_tokens: 580,
        },
        timings: {
          cache_n: 320,
        },
      } as unknown as ChatCompletion;

      const parsed = parseAiUsageFromEvent({
        userId: 'user-1',
        feature: 'resume_rating',
        provider: 'llama.cpp',
        requestedModel: 'Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M',
        durationMs: 2100,
        status: 'SUCCESS',
        response,
      });

      expect(parsed.cacheHitTokens).toBe(320);
      expect(parsed.cacheMissTokens).toBe(180);
      expect(parsed.reasoningTokens).toBeNull();
    });

    it('handles error events without a response gracefully', () => {
      expect(
        parseAiUsageFromEvent({
          userId: 'user-2',
          feature: 'resume_rating',
          provider: 'llama.cpp',
          requestedModel: 'Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M',
          durationMs: 500,
          status: 'ERROR',
        }),
      ).toEqual({
        userId: 'user-2',
        feature: 'resume_rating',
        provider: 'llama.cpp',
        model: 'Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M',
        responseId: null,
        status: 'ERROR',
        finishReason: null,
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        cacheHitTokens: null,
        cacheMissTokens: null,
        reasoningTokens: null,
        durationMs: 500,
      });
    });
  });
});

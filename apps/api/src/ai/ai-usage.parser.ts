import type { AiCompletionEvent, AiUsageStatus } from './ai.events';

export interface ParsedAiUsageRecord {
  userId: string;
  feature: string;
  provider: string;
  model: string;
  responseId: string | null;
  status: AiUsageStatus;
  finishReason: string | null;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cacheHitTokens: number | null;
  cacheMissTokens: number | null;
  reasoningTokens: number | null;
  durationMs: number;
}

const KNOWN_PROVIDERS: readonly [RegExp, string][] = [
  [/openai\.com$/i, 'openai'],
  [/openrouter\.ai$/i, 'openrouter'],
  [/opencode\.ai$/i, 'opencode'],
  [/googleapis\.com$/i, 'google'],
  [/anthropic\.com$/i, 'anthropic'],
  [/groq\.com$/i, 'groq'],
  [/deepseek\.com$/i, 'deepseek'],
  [/^(?:localhost|127\.0\.0\.1|::1|llama|llama-server)$/i, 'llama.cpp'],
];

/**
 * Resolves a normalized provider label from an explicit `AI_PROVIDER` override
 * or the configured `AI_BASE_URL` (returning `'unknown'` when unset).
 */
export function resolveAiProvider(baseUrl?: string, explicitProvider?: string): string {
  const trimmedProvider = explicitProvider?.trim();
  if (trimmedProvider) {
    return trimmedProvider.toLowerCase();
  }

  if (!baseUrl) {
    return 'unknown';
  }

  try {
    const hostname = new URL(baseUrl).hostname.replace(/^\[|\]$/g, '');
    for (const [pattern, name] of KNOWN_PROVIDERS) {
      if (pattern.test(hostname)) {
        return name;
      }
    }
    return hostname.toLowerCase() || 'unknown';
  } catch {
    return 'unknown';
  }
}

function toNonNegativeInt(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.trunc(value);
}

/**
 * Extracts normalized token, cache, reasoning, and completion metadata from
 * an OpenAI-compatible `ChatCompletion` response (supporting OpenAI, DeepSeek,
 * OpenRouter, and `llama.cpp` server extensions).
 */
export function parseAiUsageFromEvent(event: AiCompletionEvent): ParsedAiUsageRecord {
  const response = event.response;
  const rawResponse = response as unknown as Record<string, unknown> | undefined;
  const usage = response?.usage;
  const rawUsage = usage as unknown as Record<string, unknown> | undefined;
  const timings = rawResponse?.timings as Record<string, unknown> | undefined;

  const inputTokens = toNonNegativeInt(usage?.prompt_tokens) ?? 0;
  const outputTokens = toNonNegativeInt(usage?.completion_tokens) ?? 0;
  const totalTokens = toNonNegativeInt(usage?.total_tokens) ?? inputTokens + outputTokens;

  const cacheHitTokens =
    toNonNegativeInt(usage?.prompt_tokens_details?.cached_tokens) ??
    toNonNegativeInt(rawUsage?.prompt_cache_hit_tokens) ??
    toNonNegativeInt(timings?.cache_n);

  const explicitCacheMiss = toNonNegativeInt(rawUsage?.prompt_cache_miss_tokens);
  const cacheMissTokens =
    explicitCacheMiss ?? (cacheHitTokens !== null ? Math.max(0, inputTokens - cacheHitTokens) : null);

  const reasoningTokens = toNonNegativeInt(usage?.completion_tokens_details?.reasoning_tokens);

  return {
    userId: event.userId,
    feature: event.feature,
    provider: event.provider,
    model: response?.model?.trim() || event.requestedModel,
    responseId: response?.id ?? null,
    status: event.status,
    finishReason: response?.choices?.[0]?.finish_reason ?? null,
    inputTokens,
    outputTokens,
    totalTokens,
    cacheHitTokens,
    cacheMissTokens,
    reasoningTokens,
    durationMs: Math.max(0, Math.trunc(event.durationMs)),
  };
}

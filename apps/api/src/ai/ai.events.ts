import type { ChatCompletion } from 'openai/resources/chat/completions';

export const AI_COMPLETION_EVENT = 'ai.completion';

export type AiUsageStatus = 'SUCCESS' | 'ERROR';

export interface AiCompletionEvent {
  userId: string;
  feature: string;
  provider: string;
  requestedModel: string;
  durationMs: number;
  status: AiUsageStatus;
  response?: ChatCompletion;
}

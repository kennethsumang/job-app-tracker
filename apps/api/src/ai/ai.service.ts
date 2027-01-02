import { Inject, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import type OpenAI from 'openai';
import type {
  ChatCompletion,
  ChatCompletionCreateParamsNonStreaming,
  ChatCompletionMessageParam,
} from 'openai/resources/chat/completions';
import type { EnvConfig } from '../config/env.validation';
import { AI_COMPLETION_EVENT, type AiCompletionEvent } from './ai.events';
import { resolveAiProvider } from './ai-usage.parser';

export const AI_OPENAI_CLIENT = Symbol('AI_OPENAI_CLIENT');

const DEFAULT_STANDARD_MAX_TOKENS = 512;
const DEFAULT_REASONING_MAX_TOKENS = 2048;

/**
 * Matches OpenAI reasoning-family models (e.g. o1, o3, o4-mini, gpt-5*) that
 * reject custom `temperature` values and consume reasoning tokens within `max_completion_tokens`.
 */
export function isReasoningModel(modelName: string): boolean {
  return /^(?:o\d|gpt-5)/i.test(modelName.trim());
}

export interface CreateAiChatCompletionParams {
  userId: string;
  feature: string;
  messages: ChatCompletionMessageParam[];
  responseFormat?: ChatCompletionCreateParamsNonStreaming['response_format'];
  temperature?: number;
  maxCompletionTokens?: number;
  reasoningMaxCompletionTokens?: number;
  model?: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly aiServicesEnabled: boolean;
  private readonly defaultModel: string;
  private readonly provider: string;

  constructor(
    @Inject(AI_OPENAI_CLIENT) private readonly openai: OpenAI | null,
    config: ConfigService<EnvConfig, true>,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.aiServicesEnabled = config.get('AI_SERVICES_ENABLED', { infer: true });
    this.defaultModel = config.get('AI_MODEL_NAME', { infer: true });
    this.provider = resolveAiProvider(
      config.get('AI_BASE_URL', { infer: true }),
      config.get('AI_PROVIDER', { infer: true }),
    );
  }

  assertEnabled(): void {
    if (!this.aiServicesEnabled) {
      throw new ServiceUnavailableException('AI features are currently disabled.');
    }
  }

  async createChatCompletion(params: CreateAiChatCompletionParams): Promise<ChatCompletion> {
    this.assertEnabled();

    if (!this.openai) {
      throw new ServiceUnavailableException('AI service is not configured.');
    }

    const model = params.model ?? this.defaultModel;
    const reasoningModel = isReasoningModel(model);
    const maxTokens = reasoningModel
      ? (params.reasoningMaxCompletionTokens ?? DEFAULT_REASONING_MAX_TOKENS)
      : (params.maxCompletionTokens ?? DEFAULT_STANDARD_MAX_TOKENS);

    const startedAt = performance.now();

    try {
      const response = await this.openai.chat.completions.create({
        model,
        ...(reasoningModel || params.temperature === undefined ? {} : { temperature: params.temperature }),
        max_completion_tokens: maxTokens,
        ...(params.responseFormat ? { response_format: params.responseFormat } : {}),
        messages: params.messages,
      });

      const event: AiCompletionEvent = {
        userId: params.userId,
        feature: params.feature,
        provider: this.provider,
        requestedModel: model,
        durationMs: Math.round(performance.now() - startedAt),
        status: 'SUCCESS',
        response,
      };
      this.eventEmitter.emit(AI_COMPLETION_EVENT, event);

      return response;
    } catch (error) {
      const event: AiCompletionEvent = {
        userId: params.userId,
        feature: params.feature,
        provider: this.provider,
        requestedModel: model,
        durationMs: Math.round(performance.now() - startedAt),
        status: 'ERROR',
      };
      this.eventEmitter.emit(AI_COMPLETION_EVENT, event);

      this.logger.error(
        `Failed to communicate with AI provider "${this.provider}"`,
        error instanceof Error ? error.stack : error,
      );
      throw new ServiceUnavailableException('AI service is currently unavailable.');
    }
  }
}

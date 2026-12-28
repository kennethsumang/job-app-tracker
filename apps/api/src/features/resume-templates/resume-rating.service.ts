import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type OpenAI from 'openai';
import type { EnvConfig } from '../../config/env.validation';
import { MAX_RESUME_RATING_TEXT_LENGTH, MIN_RESUME_RATING_TEXT_LENGTH } from './dto/rate-resume-template.dto';
import { RESUME_RATING_SYSTEM_PROMPT } from './prompts/resume-rating.prompt';
import { SECURITY_SYSTEM_PROMPT } from './prompts/security.prompt';

export const LLAMA_OPENAI_CLIENT = Symbol('LLAMA_OPENAI_CLIENT');

export interface ResumeRatingResult {
  rating: number;
  feedback: string;
}

const MAX_COMPLETION_TOKENS = 512;

function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

function isValidRating(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 1 && value <= 10;
}

/**
 * Parses the model response into a validated 1.0–10.0 rating (1 decimal place) and feedback string.
 * Supports JSON responses (including markdown-fenced JSON) with a plain-text regex fallback.
 */
export function parseResumeRatingResponse(rawContent: string): ResumeRatingResult {
  const trimmed = rawContent.trim();
  if (!trimmed) {
    throw new BadGatewayException('LLM returned an empty response');
  }

  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  let parsedJson: unknown;
  let isJson = false;
  try {
    parsedJson = JSON.parse(unfenced);
    isJson = true;
  } catch {
    // Fall through to plain-text extraction below.
  }

  if (isJson && typeof parsedJson === 'object' && parsedJson !== null) {
    const record = parsedJson as Record<string, unknown>;
    const numericRating = typeof record.rating === 'string' ? Number(record.rating) : record.rating;

    if (!isValidRating(numericRating)) {
      throw new BadGatewayException('LLM returned an out-of-range resume rating');
    }

    const feedback =
      typeof record.feedback === 'string' && record.feedback.trim().length > 0
        ? record.feedback.trim()
        : 'No additional feedback provided.';
    return {
      rating: roundToOneDecimal(numericRating),
      feedback,
    };
  }

  const match = trimmed.match(/(?<![\d.])(10(?:\.0+)?|[1-9](?:\.\d+)?)(?![\d.])/);
  if (match) {
    const extracted = Number(match[1]);
    if (isValidRating(extracted)) {
      return {
        rating: roundToOneDecimal(extracted),
        feedback: trimmed,
      };
    }
  }

  throw new BadGatewayException('LLM returned an invalid resume rating');
}

@Injectable()
export class ResumeRatingService {
  private readonly logger = new Logger(ResumeRatingService.name);
  private readonly modelName: string;

  constructor(
    @Inject(LLAMA_OPENAI_CLIENT) private readonly openai: OpenAI,
    config: ConfigService<EnvConfig, true>,
  ) {
    this.modelName = config.get('LLAMA_MODEL_NAME', { infer: true });
  }

  async rateResume(text: string, title?: string): Promise<ResumeRatingResult> {
    const resumeText = text.replace(/\r\n/g, '\n').trim();
    if (resumeText.length < MIN_RESUME_RATING_TEXT_LENGTH) {
      throw new BadRequestException(`Resume text must be at least ${MIN_RESUME_RATING_TEXT_LENGTH} characters`);
    }
    if (resumeText.length > MAX_RESUME_RATING_TEXT_LENGTH) {
      throw new BadRequestException(`Resume text must be at most ${MAX_RESUME_RATING_TEXT_LENGTH} characters`);
    }

    const sanitizedTitle = title?.trim();
    const userMessage = sanitizedTitle
      ? `Resume title: ${sanitizedTitle}\n\n<resume>\n${resumeText}\n</resume>`
      : `<resume>\n${resumeText}\n</resume>`;

    let rawContent: string | null | undefined;
    try {
      const completion = await this.openai.chat.completions.create({
        model: this.modelName,
        temperature: 0.2,
        max_tokens: MAX_COMPLETION_TOKENS,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: SECURITY_SYSTEM_PROMPT,
          },
          {
            role: 'system',
            content: RESUME_RATING_SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: userMessage,
          },
        ],
      });

      rawContent = completion.choices[0]?.message?.content;
    } catch (error) {
      this.logger.error('Failed to communicate with llama.cpp server', error instanceof Error ? error.stack : error);
      throw new ServiceUnavailableException('Resume rating service is currently unavailable');
    }

    return parseResumeRatingResponse(rawContent ?? '');
  }
}

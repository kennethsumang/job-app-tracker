import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { DrizzleService } from '../db/drizzle.service';
import { aiUsageLogs } from '../db/schema';
import { AI_COMPLETION_EVENT, type AiCompletionEvent } from './ai.events';
import { parseAiUsageFromEvent } from './ai-usage.parser';

@Injectable()
export class AiUsageListener {
  private readonly logger = new Logger(AiUsageListener.name);

  constructor(private readonly drizzle: DrizzleService) {}

  @OnEvent(AI_COMPLETION_EVENT, { async: true })
  async handleAiCompletion(event: AiCompletionEvent): Promise<void> {
    const record = parseAiUsageFromEvent(event);

    try {
      await this.drizzle.db.insert(aiUsageLogs).values(record);
    } catch (error) {
      this.logger.error(
        `Failed to persist AI usage log for feature "${event.feature}"`,
        error instanceof Error ? error.stack : error,
      );
    }
  }
}

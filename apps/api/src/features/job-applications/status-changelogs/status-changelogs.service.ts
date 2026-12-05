import { Injectable, NotFoundException } from '@nestjs/common';
import { and, desc, eq, isNull } from 'drizzle-orm';
import { DrizzleService } from '../../../db/drizzle.service';
import { jobApplications, statusChangelogs } from '../../../db/schema';
import type { JobApplicationStatusChangelog } from '../types';

@Injectable()
export class StatusChangelogsService {
  constructor(private readonly drizzleService: DrizzleService) {}

  async getApplicationStatusChangelogs(
    userId: string,
    applicationId: string,
  ): Promise<JobApplicationStatusChangelog[]> {
    // Verify the application belongs to the user and is not soft-deleted
    const [application] = await this.drizzleService.db
      .select({ id: jobApplications.id })
      .from(jobApplications)
      .where(
        and(
          eq(jobApplications.id, applicationId),
          eq(jobApplications.userId, userId),
          isNull(jobApplications.deletedAt),
        ),
      )
      .limit(1);

    if (!application) {
      throw new NotFoundException('Application not found');
    }

    const changelogs = await this.drizzleService.db
      .select({
        id: statusChangelogs.id,
        jobApplicationId: statusChangelogs.applicationId,
        oldStatus: statusChangelogs.oldStatus,
        newStatus: statusChangelogs.newStatus,
        createdAt: statusChangelogs.createdAt,
      })
      .from(statusChangelogs)
      .where(eq(statusChangelogs.applicationId, applicationId))
      .orderBy(desc(statusChangelogs.createdAt));

    return changelogs;
  }
}

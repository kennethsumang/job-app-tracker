import { Module } from '@nestjs/common';
import { InterviewsController } from './interviews/interviews.controller';
import { InterviewsService } from './interviews/interviews.service';
import { JobApplicationsController } from './job-applications.controller';
import { JobApplicationsService } from './job-applications.service';
import { StatusChangelogsController } from './status-changelogs/status-changelogs.controller';
import { StatusChangelogsService } from './status-changelogs/status-changelogs.service';

@Module({
  controllers: [JobApplicationsController, InterviewsController, StatusChangelogsController],
  providers: [JobApplicationsService, InterviewsService, StatusChangelogsService],
})
export class JobApplicationsModule {}

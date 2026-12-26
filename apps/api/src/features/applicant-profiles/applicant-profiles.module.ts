import { Module } from '@nestjs/common';
import { ApplicantProfilesController } from './applicant-profiles.controller';
import { ApplicantProfilesService } from './applicant-profiles.service';
import { WorkExperiencesController } from './work-experiences/work-experiences.controller';
import { WorkExperiencesService } from './work-experiences/work-experiences.service';

@Module({
  controllers: [ApplicantProfilesController, WorkExperiencesController],
  providers: [ApplicantProfilesService, WorkExperiencesService],
})
export class ApplicantProfilesModule {}

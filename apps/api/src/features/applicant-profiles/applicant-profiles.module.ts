import { Module } from '@nestjs/common';
import { ApplicantProfilesController } from './applicant-profiles.controller';
import { ApplicantProfilesService } from './applicant-profiles.service';
import { EducationsController } from './educations/educations.controller';
import { EducationsService } from './educations/educations.service';
import { WorkExperiencesController } from './work-experiences/work-experiences.controller';
import { WorkExperiencesService } from './work-experiences/work-experiences.service';

@Module({
  controllers: [ApplicantProfilesController, WorkExperiencesController, EducationsController],
  providers: [ApplicantProfilesService, WorkExperiencesService, EducationsService],
})
export class ApplicantProfilesModule {}

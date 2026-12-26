import { Module } from '@nestjs/common';
import { ApplicantProfilesController } from './applicant-profiles.controller';
import { ApplicantProfilesService } from './applicant-profiles.service';
import { CredentialsController } from './credentials/credentials.controller';
import { CredentialsService } from './credentials/credentials.service';
import { EducationsController } from './educations/educations.controller';
import { EducationsService } from './educations/educations.service';
import { WorkExperiencesController } from './work-experiences/work-experiences.controller';
import { WorkExperiencesService } from './work-experiences/work-experiences.service';

@Module({
  controllers: [ApplicantProfilesController, WorkExperiencesController, EducationsController, CredentialsController],
  providers: [ApplicantProfilesService, WorkExperiencesService, EducationsService, CredentialsService],
})
export class ApplicantProfilesModule {}

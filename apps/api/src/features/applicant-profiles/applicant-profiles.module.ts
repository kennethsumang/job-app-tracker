import { Module } from '@nestjs/common';
import { ApplicantProfilesController } from './applicant-profiles.controller';
import { ApplicantProfilesService } from './applicant-profiles.service';
import { CredentialsController } from './credentials/credentials.controller';
import { CredentialsService } from './credentials/credentials.service';
import { EducationsController } from './educations/educations.controller';
import { EducationsService } from './educations/educations.service';
import { SkillsController } from './skills/skills.controller';
import { SkillsService } from './skills/skills.service';
import { WorkExperiencesController } from './work-experiences/work-experiences.controller';
import { WorkExperiencesService } from './work-experiences/work-experiences.service';

@Module({
  controllers: [
    ApplicantProfilesController,
    WorkExperiencesController,
    EducationsController,
    CredentialsController,
    SkillsController,
  ],
  providers: [
    ApplicantProfilesService,
    WorkExperiencesService,
    EducationsService,
    CredentialsService,
    SkillsService,
  ],
})
export class ApplicantProfilesModule {}

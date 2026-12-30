import { Module } from '@nestjs/common';
import { ResumeTemplatesController } from './resume-templates.controller';
import { ResumeTemplatesService } from './resume-templates.service';

@Module({
  controllers: [ResumeTemplatesController],
  providers: [ResumeTemplatesService],
})
export class ResumeTemplatesModule {}

import { Module } from '@nestjs/common';
import { AiModule } from '../../ai/ai.module';
import { ResumeRatingController } from './resume-rating.controller';
import { ResumeRatingService } from './resume-rating.service';

@Module({
  imports: [AiModule],
  controllers: [ResumeRatingController],
  providers: [ResumeRatingService],
})
export class ResumeRatingModule {}

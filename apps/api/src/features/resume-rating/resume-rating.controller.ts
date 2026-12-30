import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { RateResumeDto } from './dto/rate-resume.dto';
import { RateResumeResponse } from './responses/resume-rating.response';
import { type ResumeRatingResult, ResumeRatingService } from './resume-rating.service';

@ApiTags('Resume Rating')
@Controller({ version: '1', path: 'resume-templates' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class ResumeRatingController {
  constructor(private readonly resumeRatingService: ResumeRatingService) {}

  @Post('rate')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @ApiOperation({ summary: 'Rate resolved plain-text resume content from 1.0 to 10.0 using the configured AI model' })
  @ApiResponse({ status: 200, description: 'Resume rating returned.', type: RateResumeResponse })
  @ApiResponse({ status: 400, description: 'Resume text is missing, too short, or exceeds maximum length.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 429, description: 'Too many resume rating requests.' })
  @ApiResponse({ status: 502, description: 'LLM returned an invalid response.' })
  @ApiResponse({ status: 503, description: 'AI service is disabled or currently unavailable.' })
  async rateResume(@Session() session: UserSession, @Body() dto: RateResumeDto): Promise<ResumeRatingResult> {
    return this.resumeRatingService.rateResume(session.user.id, dto.text, dto.title);
  }
}

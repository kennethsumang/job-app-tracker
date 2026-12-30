import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { ResumeRatingController } from './resume-rating.controller';
import { ResumeRatingService } from './resume-rating.service';

describe('ResumeRatingController', () => {
  let controller: ResumeRatingController;
  let service: jest.Mocked<ResumeRatingService>;

  const session = { user: { id: 'user-1' } } as UserSession;

  beforeEach(async () => {
    const mockService = {
      rateResume: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResumeRatingController],
      providers: [{ provide: ResumeRatingService, useValue: mockService }],
    }).compile();

    controller = module.get(ResumeRatingController);
    service = module.get(ResumeRatingService);
  });

  it('passes authenticated userId, text, and title to ResumeRatingService', async () => {
    const dto = {
      title: 'Full-Stack Resume',
      text: 'Jane Doe — Senior Software Engineer with 8 years of experience.',
    };
    const ratingResult = { rating: 8.4, feedback: 'Well structured resume.' };
    service.rateResume.mockResolvedValueOnce(ratingResult);

    await expect(controller.rateResume(session, dto)).resolves.toEqual(ratingResult);
    expect(service.rateResume).toHaveBeenCalledWith('user-1', dto.text, dto.title);
  });
});

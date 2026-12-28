import { BadGatewayException, BadRequestException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { MAX_RESUME_RATING_TEXT_LENGTH } from './dto/rate-resume-template.dto';
import { LLAMA_OPENAI_CLIENT, parseResumeRatingResponse, ResumeRatingService } from './resume-rating.service';

describe('ResumeRatingService', () => {
  let service: ResumeRatingService;
  let createCompletion: jest.Mock;

  const sampleResumeText =
    'Jane Doe — Senior Software Engineer\nBuilt scalable NestJS and React platforms.\nReduced API p95 latency by 40%.';

  beforeEach(async () => {
    createCompletion = jest.fn();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResumeRatingService,
        {
          provide: LLAMA_OPENAI_CLIENT,
          useValue: {
            chat: {
              completions: {
                create: createCompletion,
              },
            },
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'LLAMA_MODEL_NAME') {
                return 'Qwen/Qwen2.5-1.5B-Instruct-GGUF:Q4_K_M';
              }
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    service = module.get(ResumeRatingService);
  });

  describe('parseResumeRatingResponse', () => {
    it('parses a JSON object and rounds rating to one decimal place', () => {
      expect(parseResumeRatingResponse('{"rating": 8.36, "feedback": "Strong quantified impact."}')).toEqual({
        rating: 8.4,
        feedback: 'Strong quantified impact.',
      });
    });

    it('parses markdown-fenced JSON responses', () => {
      expect(parseResumeRatingResponse('```json\n{"rating": 7.5, "feedback": "Clear layout."}\n```')).toEqual({
        rating: 7.5,
        feedback: 'Clear layout.',
      });
    });

    it('falls back to extracting a rating from plain text when JSON parsing fails', () => {
      expect(parseResumeRatingResponse('I would rate this resume 8.2/10 for strong technical clarity.')).toEqual({
        rating: 8.2,
        feedback: 'I would rate this resume 8.2/10 for strong technical clarity.',
      });
    });

    it('throws BadGatewayException for empty or out-of-range ratings', () => {
      expect(() => parseResumeRatingResponse('')).toThrow(BadGatewayException);
      expect(() => parseResumeRatingResponse('{"rating": 12.5, "feedback": "Too high"}')).toThrow(BadGatewayException);
      expect(() => parseResumeRatingResponse('No numeric score here.')).toThrow(BadGatewayException);
    });
  });

  describe('rateResume', () => {
    it('sends resolved resume text with bounded max_tokens and returns the parsed rating', async () => {
      createCompletion.mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: '{"rating": 8.7, "feedback": "Strong metrics and concise summary."}',
            },
          },
        ],
      });

      const result = await service.rateResume(sampleResumeText, 'Senior Backend Resume');

      expect(result).toEqual({
        rating: 8.7,
        feedback: 'Strong metrics and concise summary.',
      });
      expect(createCompletion).toHaveBeenCalledWith(
        expect.objectContaining({
          model: 'Qwen/Qwen2.5-1.5B-Instruct-GGUF:Q4_K_M',
          max_tokens: 512,
          response_format: { type: 'json_object' },
          messages: expect.arrayContaining([
            expect.objectContaining({ role: 'system' }),
            expect.objectContaining({
              role: 'user',
              content: expect.stringContaining('<resume>\nJane Doe — Senior Software Engineer'),
            }),
          ]),
        }),
      );
    });

    it('throws BadRequestException when the resume text is too short', async () => {
      await expect(service.rateResume('   Too short   ')).rejects.toThrow(BadRequestException);
      expect(createCompletion).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when the resume text exceeds the maximum length', async () => {
      const oversized = 'a'.repeat(MAX_RESUME_RATING_TEXT_LENGTH + 1);
      await expect(service.rateResume(oversized)).rejects.toThrow(BadRequestException);
      expect(createCompletion).not.toHaveBeenCalled();
    });

    it('throws ServiceUnavailableException when the llama.cpp server fails', async () => {
      createCompletion.mockRejectedValueOnce(new Error('ECONNREFUSED'));

      await expect(service.rateResume(sampleResumeText)).rejects.toThrow(ServiceUnavailableException);
    });
  });
});

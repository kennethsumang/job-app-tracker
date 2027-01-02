import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { AI_COMPLETION_EVENT } from './ai.events';
import { AI_OPENAI_CLIENT, AiService } from './ai.service';

describe('AiService', () => {
  let createCompletion: jest.Mock;
  let emit: jest.Mock;

  async function buildService(configOverrides: Record<string, unknown> = {}) {
    createCompletion = jest.fn();
    emit = jest.fn();

    const defaults: Record<string, unknown> = {
      AI_SERVICES_ENABLED: true,
      AI_BASE_URL: 'http://localhost:8080/v1',
      AI_MODEL_NAME: 'Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M',
      AI_PROVIDER: undefined,
      ...configOverrides,
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        {
          provide: AI_OPENAI_CLIENT,
          useValue: { chat: { completions: { create: createCompletion } } },
        },
        {
          provide: ConfigService,
          useValue: { get: jest.fn((key: string) => defaults[key]) },
        },
        {
          provide: EventEmitter2,
          useValue: { emit },
        },
      ],
    }).compile();

    return module.get(AiService);
  }

  it('calls the provider and emits ai.completion with the response on success', async () => {
    const service = await buildService();
    const mockResponse = {
      id: 'chatcmpl-1',
      model: 'Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M',
      choices: [{ message: { content: '{"rating": 8.5, "feedback": "Solid."}' }, finish_reason: 'stop' }],
      usage: { prompt_tokens: 200, completion_tokens: 50, total_tokens: 250 },
    };
    createCompletion.mockResolvedValueOnce(mockResponse);

    const result = await service.createChatCompletion({
      userId: 'user-1',
      feature: 'resume_rating',
      temperature: 0.2,
      messages: [{ role: 'user', content: 'hi' }],
    });

    expect(result).toBe(mockResponse);
    expect(createCompletion).toHaveBeenCalledWith(
      expect.objectContaining({
        model: 'Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M',
        temperature: 0.2,
        max_completion_tokens: 512,
      }),
    );
    expect(emit).toHaveBeenCalledWith(
      AI_COMPLETION_EVENT,
      expect.objectContaining({
        userId: 'user-1',
        feature: 'resume_rating',
        provider: 'llama.cpp',
        requestedModel: 'Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M',
        status: 'SUCCESS',
        response: mockResponse,
      }),
    );
  });

  it('omits temperature and raises max_completion_tokens for OpenAI reasoning models', async () => {
    const service = await buildService({
      AI_BASE_URL: 'https://api.openai.com/v1',
      AI_MODEL_NAME: 'gpt-5-mini',
    });
    createCompletion.mockResolvedValueOnce({ id: 'chatcmpl-2', choices: [] });

    await service.createChatCompletion({
      userId: 'user-1',
      feature: 'resume_rating',
      temperature: 0.2,
      messages: [{ role: 'user', content: 'hi' }],
    });

    const callArgs = createCompletion.mock.calls[0][0] as Record<string, unknown>;
    expect(callArgs.model).toBe('gpt-5-mini');
    expect(callArgs.max_completion_tokens).toBe(2048);
    expect(callArgs.temperature).toBeUndefined();
    expect(emit).toHaveBeenCalledWith(
      AI_COMPLETION_EVENT,
      expect.objectContaining({ provider: 'openai', status: 'SUCCESS' }),
    );
  });

  it('emits an ERROR event and throws ServiceUnavailableException when the provider fails', async () => {
    const service = await buildService();
    createCompletion.mockRejectedValueOnce(new Error('ECONNREFUSED'));

    await expect(
      service.createChatCompletion({
        userId: 'user-1',
        feature: 'resume_rating',
        messages: [{ role: 'user', content: 'hi' }],
      }),
    ).rejects.toThrow(ServiceUnavailableException);

    expect(emit).toHaveBeenCalledWith(
      AI_COMPLETION_EVENT,
      expect.objectContaining({
        userId: 'user-1',
        feature: 'resume_rating',
        provider: 'llama.cpp',
        status: 'ERROR',
      }),
    );
  });

  it('throws a sanitized ServiceUnavailableException when AI services are disabled', async () => {
    const service = await buildService({ AI_SERVICES_ENABLED: false });

    await expect(
      service.createChatCompletion({
        userId: 'user-1',
        feature: 'resume_rating',
        messages: [{ role: 'user', content: 'hi' }],
      }),
    ).rejects.toThrow(new ServiceUnavailableException('AI features are currently disabled.'));

    expect(createCompletion).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });

  it('throws ServiceUnavailableException when enabled without an initialized OpenAI client', async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        { provide: AI_OPENAI_CLIENT, useValue: null },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(
              (key: string) =>
                ({
                  AI_SERVICES_ENABLED: true,
                  AI_BASE_URL: 'https://api.openai.com/v1',
                  AI_MODEL_NAME: 'gpt-5-mini',
                  AI_PROVIDER: undefined,
                })[key],
            ),
          },
        },
        { provide: EventEmitter2, useValue: { emit: jest.fn() } },
      ],
    }).compile();

    const service = module.get(AiService);
    await expect(
      service.createChatCompletion({
        userId: 'user-1',
        feature: 'resume_rating',
        messages: [{ role: 'user', content: 'hi' }],
      }),
    ).rejects.toThrow(new ServiceUnavailableException('AI service is not configured.'));
  });
});

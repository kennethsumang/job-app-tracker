import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { MailerService } from '@nestjs-modules/mailer';
import { MailerModule } from './mailer.module';

describe('MailerModule', () => {
  let module: TestingModule;
  let mailerService: MailerService;

  const originalEnv = process.env;

  beforeAll(() => {
    process.env = {
      ...originalEnv,
      MAIL_HOST: 'smtp.example.com',
      MAIL_PORT: '587',
      MAIL_USER: 'test@example.com',
      MAIL_PASSWORD: 'test-password',
      MAIL_FROM: 'noreply@example.com',
      MAIL_SECURE: 'false',
    };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  beforeEach(async () => {
    module = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), MailerModule],
    }).compile();

    mailerService = module.get<MailerService>(MailerService);
  });

  afterEach(async () => {
    await module.close();
  });

  it('should compile the module', () => {
    expect(module).toBeDefined();
  });

  it('should expose MailerService', () => {
    expect(mailerService).toBeDefined();
    expect(mailerService).toBeInstanceOf(MailerService);
  });
});

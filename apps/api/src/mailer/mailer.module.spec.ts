import { ConfigModule } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { MAILER_OPTIONS, MailerOptions, MailerService } from '@nestjs-modules/mailer';
import { validateEnv } from '../config/env.validation';
import { MailerModule } from './mailer.module';

interface SmtpTransportOptions {
  host: string;
  port: number;
  secure: boolean;
  requireTLS?: boolean;
  tls?: {
    minVersion?: string;
  };
  auth?: {
    user: string;
    pass: string;
  };
}

describe('MailerModule', () => {
  const originalEnv = process.env;

  const baseEnv = {
    DATABASE_URL: 'postgres://user:pass@localhost:5432/test',
    BETTER_AUTH_SECRET: 'a-very-long-test-secret-with-at-least-32-chars',
    GOOGLE_CLIENT_ID: 'test-google-client-id',
    GOOGLE_CLIENT_SECRET: 'test-google-client-secret',
    MAIL_HOST: 'smtp.example.com',
    MAIL_PORT: '587',
    MAIL_USER: 'test@example.com',
    MAIL_PASSWORD: 'test-password',
    MAIL_FROM: 'noreply@example.com',
    MAIL_SECURE: 'false',
  };

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('default module compilation', () => {
    let module: TestingModule;
    let mailerService: MailerService;

    beforeEach(async () => {
      process.env = {
        ...originalEnv,
        ...baseEnv,
      };

      module = await Test.createTestingModule({
        imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }), MailerModule],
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

  describe('SMTP TLS configuration', () => {
    it('enables implicit TLS and TLSv1.2 minimum when MAIL_SECURE=true with validateEnv', async () => {
      process.env = {
        ...originalEnv,
        ...baseEnv,
        MAIL_PORT: '465',
        MAIL_SECURE: 'true',
      };

      const module = await Test.createTestingModule({
        imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, validate: validateEnv }), MailerModule],
      }).compile();

      try {
        const options = module.get<MailerOptions>(MAILER_OPTIONS);
        const transport = options.transport as SmtpTransportOptions;

        expect(transport.port).toBe(465);
        expect(transport.secure).toBe(true);
        expect(transport.requireTLS).toBeUndefined();
        expect(transport.tls).toEqual({ minVersion: 'TLSv1.2' });
      } finally {
        await module.close();
      }
    });

    it('enforces STARTTLS (requireTLS) and TLSv1.2 minimum when MAIL_SECURE=false with validateEnv', async () => {
      process.env = {
        ...originalEnv,
        ...baseEnv,
        MAIL_PORT: '587',
        MAIL_SECURE: 'false',
      };

      const module = await Test.createTestingModule({
        imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, validate: validateEnv }), MailerModule],
      }).compile();

      try {
        const options = module.get<MailerOptions>(MAILER_OPTIONS);
        const transport = options.transport as SmtpTransportOptions;

        expect(transport.port).toBe(587);
        expect(transport.secure).toBe(false);
        expect(transport.requireTLS).toBe(true);
        expect(transport.tls).toEqual({ minVersion: 'TLSv1.2' });
      } finally {
        await module.close();
      }
    });

    it('handles raw string MAIL_SECURE="false" safely when validateEnv is not used', async () => {
      process.env = {
        ...originalEnv,
        ...baseEnv,
        MAIL_SECURE: 'false',
      };

      const module = await Test.createTestingModule({
        imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }), MailerModule],
      }).compile();

      try {
        const options = module.get<MailerOptions>(MAILER_OPTIONS);
        const transport = options.transport as SmtpTransportOptions;

        expect(transport.secure).toBe(false);
        expect(transport.requireTLS).toBe(true);
        expect(transport.tls).toEqual({ minVersion: 'TLSv1.2' });
      } finally {
        await module.close();
      }
    });

    it('allows plain unauthenticated SMTP for local Mailpit in development', async () => {
      process.env = {
        ...originalEnv,
        ...baseEnv,
        NODE_ENV: 'development',
        MAIL_HOST: 'localhost',
        MAIL_PORT: '1025',
        MAIL_SECURE: 'false',
      };

      const module = await Test.createTestingModule({
        imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, validate: validateEnv }), MailerModule],
      }).compile();

      try {
        const options = module.get<MailerOptions>(MAILER_OPTIONS);
        const transport = options.transport as SmtpTransportOptions;

        expect(transport.host).toBe('localhost');
        expect(transport.port).toBe(1025);
        expect(transport.secure).toBe(false);
        expect(transport.requireTLS).toBeUndefined();
        expect(transport.tls).toBeUndefined();
        expect(transport.auth).toBeUndefined();
      } finally {
        await module.close();
      }
    });

    it('still enforces STARTTLS and auth for localhost when NODE_ENV=production', async () => {
      process.env = {
        ...originalEnv,
        ...baseEnv,
        NODE_ENV: 'production',
        FRONTEND_URL: 'https://app.example.com',
        BETTER_AUTH_URL: 'https://api.example.com',
        CORS_ORIGIN: 'https://app.example.com',
        MAIL_HOST: 'localhost',
        MAIL_PORT: '587',
        MAIL_SECURE: 'false',
      };

      const module = await Test.createTestingModule({
        imports: [ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true, validate: validateEnv }), MailerModule],
      }).compile();

      try {
        const options = module.get<MailerOptions>(MAILER_OPTIONS);
        const transport = options.transport as SmtpTransportOptions;

        expect(transport.secure).toBe(false);
        expect(transport.requireTLS).toBe(true);
        expect(transport.tls).toEqual({ minVersion: 'TLSv1.2' });
        expect(transport.auth).toEqual({
          user: 'test@example.com',
          pass: 'test-password',
        });
      } finally {
        await module.close();
      }
    });
  });
});

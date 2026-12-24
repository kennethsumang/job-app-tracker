import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerModule as NestMailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';

const LOCAL_SMTP_HOSTS = new Set(['localhost', '127.0.0.1', '::1', 'mailpit']);

/**
 * Configures the NestJS Mailer package with SMTP transport options sourced
 * entirely from environment variables. The exported module makes `MailerService`
 * available throughout the application.
 */
@Module({
  imports: [
    NestMailerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const host = configService.getOrThrow<string>('MAIL_HOST');
        const port = Number.parseInt(String(configService.getOrThrow<number | string>('MAIL_PORT')), 10);

        if (Number.isNaN(port)) {
          throw new TypeError('MAIL_PORT must be a valid number');
        }

        const rawSecure = configService.get<boolean | string>('MAIL_SECURE');
        const secure = rawSecure === true || rawSecure === 'true';
        const isProduction = configService.get<string>('NODE_ENV') === 'production';
        const isLocalDevSmtp = !isProduction && LOCAL_SMTP_HOSTS.has(host.toLowerCase());
        const user = configService.get<string>('MAIL_USER') ?? '';
        const pass = configService.get<string>('MAIL_PASSWORD') ?? '';

        return {
          transport: {
            host,
            port,
            secure,
            ...(!secure && !isLocalDevSmtp ? { requireTLS: true } : {}),
            ...(isLocalDevSmtp && !secure ? {} : { tls: { minVersion: 'TLSv1.2' } }),
            ...(!isLocalDevSmtp && user
              ? {
                  auth: {
                    user,
                    pass,
                  },
                }
              : {}),
          },
          defaults: {
            from: configService.getOrThrow<string>('MAIL_FROM'),
          },
          template: {
            dir: join(__dirname, '..', '..', 'mail', 'templates'),
            adapter: new HandlebarsAdapter(),
          },
        };
      },
    }),
  ],
  exports: [NestMailerModule],
})
export class MailerModule {}

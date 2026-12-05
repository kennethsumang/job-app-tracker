import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailerModule as NestMailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';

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
        const port = Number.parseInt(String(configService.getOrThrow<number | string>('MAIL_PORT')), 10);

        if (Number.isNaN(port)) {
          throw new TypeError('MAIL_PORT must be a valid number');
        }

        const rawSecure = configService.get<boolean | string>('MAIL_SECURE');
        const secure = rawSecure === true || rawSecure === 'true';

        return {
          transport: {
            host: configService.getOrThrow<string>('MAIL_HOST'),
            port,
            secure,
            ...(secure ? {} : { requireTLS: true }),
            tls: {
              minVersion: 'TLSv1.2',
            },
            auth: {
              user: configService.getOrThrow<string>('MAIL_USER'),
              pass: configService.getOrThrow<string>('MAIL_PASSWORD'),
            },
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

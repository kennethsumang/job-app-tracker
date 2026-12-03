import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { MailerService } from '@nestjs-modules/mailer';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { createAuth } from './auth/better-auth';
import { validateEnv } from './config/env.validation';
import { DrizzleModule } from './db/drizzle.module';
import { DrizzleService } from './db/drizzle.service';
import { ApplicationNotesModule } from './features/job-applications/application-notes/application-notes.module';
import { JobApplicationsModule } from './features/job-applications/job-applications.module';
import { SettingsModule } from './features/settings/settings.module';
import { UsersModule } from './features/users/users.module';
import { MailerModule } from './mailer/mailer.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateEnv,
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const trustProxy = config.get<boolean>('TRUST_PROXY') ?? false;
        return {
          throttlers: [
            {
              ttl: 60_000,
              limit: 30,
            },
          ],
          // Behind a reverse proxy every request appears to come from the
          // proxy's IP, which would either bypass rate limits entirely or lock
          // out all users at once. When TRUST_PROXY is enabled, key on the
          // original client IP from the X-Forwarded-For header instead.
          getTracker: (req) => {
            if (trustProxy) {
              const forwarded = req.headers?.['x-forwarded-for'];
              if (typeof forwarded === 'string' && forwarded.length > 0) {
                // Left-most address is the original client, added by the first
                // proxy in the chain.
                return forwarded.split(',')[0].trim();
              }
            }
            return req.ip ?? req.socket?.remoteAddress ?? 'unknown';
          },
        };
      },
    }),
    DrizzleModule,
    MailerModule,
    AuthModule.forRootAsync({
      inject: [ConfigService, DrizzleService, MailerService],
      useFactory: (config: ConfigService, drizzle: DrizzleService, mailer: MailerService) => ({
        auth: createAuth({ config, db: drizzle.db, mailer }),
        // CORS is handled globally in main.ts; better-auth's trustedOrigins
        // still validates redirect targets, but we don't want double CORS.
        disableTrustedOriginsCors: true,
        // Cap the size of JSON/urlencoded bodies parsed for non-auth routes.
        // (Auth routes are parsed by Better Auth itself; main.ts rejects
        // oversized Content-Length for those.)
        bodyParser: {
          json: { limit: config.get<string>('MAX_BODY_SIZE') ?? '100kb' },
          urlencoded: { limit: config.get<string>('MAX_BODY_SIZE') ?? '100kb' },
        },
      }),
    }),
    UsersModule,
    JobApplicationsModule,
    SettingsModule,
    ApplicationNotesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}

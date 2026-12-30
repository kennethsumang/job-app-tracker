import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { MailerService } from '@nestjs-modules/mailer';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { AiModule } from './ai/ai.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { createAuth } from './auth/better-auth';
import { validateEnv } from './config/env.validation';
import { DrizzleModule } from './db/drizzle.module';
import { DrizzleService } from './db/drizzle.service';
import { ApplicantProfilesModule } from './features/applicant-profiles/applicant-profiles.module';
import { ApplicationNotesModule } from './features/job-applications/application-notes/application-notes.module';
import { JobApplicationsModule } from './features/job-applications/job-applications.module';
import { ResumeRatingModule } from './features/resume-rating/resume-rating.module';
import { ResumeTemplatesModule } from './features/resume-templates/resume-templates.module';
import { SettingsModule } from './features/settings/settings.module';
import { UsersModule } from './features/users/users.module';
import { MailerModule } from './mailer/mailer.module';

export function getThrottlerTracker(req: Record<string, unknown>): string {
  const ip = typeof req.ip === 'string' && req.ip.length > 0 ? req.ip : undefined;
  const socket = req.socket as { remoteAddress?: unknown } | undefined;
  const remoteAddress =
    typeof socket?.remoteAddress === 'string' && socket.remoteAddress.length > 0 ? socket.remoteAddress : undefined;
  return ip ?? remoteAddress ?? 'unknown';
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateEnv,
    }),
    EventEmitterModule.forRoot(),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60_000,
          limit: 30,
        },
      ],
      // Express computes req.ip from the configured `trust proxy` setting
      // (hop count or trusted proxy CIDRs) in main.ts, preventing clients from
      // spoofing the left-most X-Forwarded-For entry.
      getTracker: getThrottlerTracker,
    }),
    DrizzleModule,
    MailerModule,
    AiModule,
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
    ApplicantProfilesModule,
    ResumeTemplatesModule,
    ResumeRatingModule,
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

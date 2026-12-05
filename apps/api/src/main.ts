import { ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import type { TrustProxyConfig } from './config/env.validation';

/**
 * Parse a body-size limit string (e.g. "100kb", "1mb") into a byte count.
 */
function parseBytesLimit(limit: string): number {
  const match = /^(\d+(?:\.\d+)?)\s*(b|kb|mb|gb)?$/i.exec(limit.trim());
  if (!match) {
    throw new Error(`Invalid MAX_BODY_SIZE: "${limit}"`);
  }
  const value = Number(match[1]);
  const unit = (match[2] ?? 'b').toLowerCase();
  const multipliers: Record<string, number> = {
    b: 1,
    kb: 1024,
    mb: 1024 ** 2,
    gb: 1024 ** 3,
  };
  return Math.floor(value * multipliers[unit]);
}

async function bootstrap() {
  // The NestJS Better Auth integration disables Nest's built-in body parser
  // and handles body parsing itself (skipping it on /api/auth/* routes).
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  const configService = app.get(ConfigService);
  const trustProxy = configService.get<TrustProxyConfig>('TRUST_PROXY') ?? false;
  app.set('trust proxy', trustProxy);
  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  const maxBodyBytes = parseBytesLimit(configService.get<string>('MAX_BODY_SIZE') ?? '100kb');

  // Reject oversized request bodies up front. This is the only guard for the
  // /api/auth/* routes, which Better Auth parses itself (without a size limit).
  app.use((req, res, next) => {
    const contentLength = Number(req.headers['content-length']);
    if (Number.isFinite(contentLength) && contentLength > maxBodyBytes) {
      res.status(413).json({
        error: { code: 413, message: 'Payload too large' },
        meta: { timestamp: new Date().toISOString() },
      });
      return;
    }
    next();
  });

  // All responses carry per-user personal data, so they must never be cached
  // by browsers, proxies, or CDNs. Force `no-store` at the HTTP layer. (The
  // web client caches in memory via TanStack Query, which is unaffected.)
  app.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'private, no-store');
    next();
  });

  // Security headers (helmet) for the whole app.
  // The Scalar API reference page (served at /docs) loads its bundle from the
  // jsDelivr CDN and injects an inline config script + styles, so the default
  // `script-src 'self'` policy would block it. Relax the directives Scalar
  // needs while keeping the rest of the default policy intact.
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          ...helmet.contentSecurityPolicy.getDefaultDirectives(),
          'script-src': ["'self'", 'https://cdn.jsdelivr.net', "'unsafe-inline'"],
          'style-src': ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
          'img-src': ["'self'", 'data:', 'https://cdn.jsdelivr.net'],
          'font-src': ["'self'", 'data:', 'https://cdn.jsdelivr.net', 'https://fonts.scalar.com'],
          'connect-src': ["'self'", 'https://cdn.jsdelivr.net', 'https://api.scalar.com'],
        },
      },
    }),
  );

  const corsOrigin = configService.get<string>('CORS_ORIGIN') ?? '';
  const corsOrigins = corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  const corsCredentials = true;

  if (corsCredentials && (corsOrigins.length === 0 || corsOrigins.includes('*'))) {
    throw new Error('CORS_ORIGIN must not be empty or "*" when credentials are enabled');
  }

  app.enableCors({
    origin: corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Api-Version'],
    credentials: corsCredentials,
  });

  app.setGlobalPrefix('api');

  app.enableVersioning({
    type: VersioningType.HEADER,
    header: 'X-Api-Version',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const httpAdapterHost = app.get(HttpAdapterHost);
  app.useGlobalFilters(new HttpExceptionFilter(httpAdapterHost));
  app.useGlobalInterceptors(new ResponseInterceptor());

  // The interactive API reference (/docs) is only exposed outside production
  // to avoid leaking the full API surface to attackers in production.
  if (!isProduction) {
    const config = new DocumentBuilder()
      .setTitle('Job App Tracker API')
      .setDescription(
        'API documentation for the Job App Tracker application. ' +
          'Authentication uses cookie-based sessions provided by Better Auth ' +
          '(see the /api/auth endpoints); protected routes require the ' +
          '`better-auth.session_token` cookie.',
      )
      .setVersion('1.0')
      .build();
    const document = SwaggerModule.createDocument(app, config);

    app.use(
      '/docs',
      apiReference({
        content: document,
        theme: 'purple',
        customFetch: (url, options) =>
          fetch(url, {
            ...options,
            headers: {
              ...(options?.headers as Record<string, string> | undefined),
              'X-Api-Version': '1',
            },
          }),
      }),
    );
  }

  const port = configService.get<number>('PORT') ?? 3000;
  await app.listen(port);
}
void bootstrap();

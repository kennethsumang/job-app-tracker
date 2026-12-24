import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/storage/secure_storage_service.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/data/google_auth_client.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mocktail/mocktail.dart';

class _MockDio extends Mock implements Dio {}

class _MockSecureStorageService extends Mock implements SecureStorageService {}

class _MockGoogleAuthClient extends Mock implements GoogleAuthClient {}

void main() {
  late _MockDio dio;
  late _MockSecureStorageService storage;
  late _MockGoogleAuthClient googleAuthClient;
  late AuthRepository repository;

  const sampleUserJson = {
    'id': 'user-1',
    'email': 'ada@example.com',
    'name': 'Ada Lovelace',
    'emailVerified': true,
    'defaultCurrency': 'PHP',
  };

  setUpAll(() {
    registerFallbackValue(Options());
  });

  setUp(() {
    dio = _MockDio();
    storage = _MockSecureStorageService();
    googleAuthClient = _MockGoogleAuthClient();
    repository = AuthRepository(
      dio: dio,
      storage: storage,
      googleAuthClient: googleAuthClient,
    );
  });

  group('AuthRepository.signInWithGoogle', () {
    test(
      'sends native Google idToken to /api/auth/sign-in/social, persists set-auth-token header, and returns AuthUser',
      () async {
        when(() => googleAuthClient.signInAndGetIdToken())
            .thenAnswer((_) async => 'google-id-token-123');

        when(
          () => dio.post<dynamic>(
            '/api/auth/sign-in/social',
            data: <String, dynamic>{
              'provider': 'google',
              'idToken': <String, dynamic>{'token': 'google-id-token-123'},
            },
          ),
        ).thenAnswer(
          (_) async => Response<dynamic>(
            requestOptions: RequestOptions(
              path: '/api/auth/sign-in/social',
            ),
            statusCode: 200,
            headers: Headers.fromMap({
              'set-auth-token': ['signed-bearer-token'],
            }),
            data: {
              'redirect': false,
              'token': 'raw-session-token',
              'user': sampleUserJson,
            },
          ),
        );

        when(() => storage.writeAuthToken(any())).thenAnswer((_) async {});
        when(() => storage.writeCachedUserJson(any())).thenAnswer((_) async {});

        final user = await repository.signInWithGoogle();

        expect(user.id, 'user-1');
        expect(user.email, 'ada@example.com');
        verify(() => storage.writeAuthToken('signed-bearer-token')).called(1);
        verify(() => storage.writeCachedUserJson(any())).called(1);
      },
    );

    test(
      'falls back to top-level body token when set-auth-token header is absent',
      () async {
        when(() => googleAuthClient.signInAndGetIdToken())
            .thenAnswer((_) async => 'google-id-token-456');

        when(
          () => dio.post<dynamic>(
            '/api/auth/sign-in/social',
            data: any(named: 'data'),
          ),
        ).thenAnswer(
          (_) async => Response<dynamic>(
            requestOptions: RequestOptions(path: '/api/auth/sign-in/social'),
            statusCode: 200,
            data: {
              'redirect': false,
              'token': 'body-session-token',
              'user': sampleUserJson,
            },
          ),
        );

        when(() => storage.writeAuthToken(any())).thenAnswer((_) async {});
        when(() => storage.writeCachedUserJson(any())).thenAnswer((_) async {});

        final user = await repository.signInWithGoogle();

        expect(user.id, 'user-1');
        verify(() => storage.writeAuthToken('body-session-token')).called(1);
      },
    );

    test(
      'propagates AuthCancelledException when native Google picker is dismissed',
      () async {
        when(() => googleAuthClient.signInAndGetIdToken())
            .thenThrow(const AuthCancelledException());

        expect(
          () => repository.signInWithGoogle(),
          throwsA(isA<AuthCancelledException>()),
        );
        verifyNever(() => dio.post<dynamic>(any(), data: any(named: 'data')));
      },
    );

    test('maps Dio 401 from social sign-in to UnauthorizedException', () async {
      when(() => googleAuthClient.signInAndGetIdToken())
          .thenAnswer((_) async => 'bad-id-token');

      when(
        () => dio.post<dynamic>(
          '/api/auth/sign-in/social',
          data: any(named: 'data'),
        ),
      ).thenThrow(
        DioException(
          requestOptions: RequestOptions(path: '/api/auth/sign-in/social'),
          type: DioExceptionType.badResponse,
          response: Response<dynamic>(
            requestOptions: RequestOptions(path: '/api/auth/sign-in/social'),
            statusCode: 401,
          ),
        ),
      );

      expect(
        () => repository.signInWithGoogle(),
        throwsA(isA<UnauthorizedException>()),
      );
    });

    test(
      'maps 404/405 and non-API HTML/JSON responses to InvalidApiServerException',
      () async {
        when(() => googleAuthClient.signInAndGetIdToken())
            .thenAnswer((_) async => 'google-id-token');

        when(
          () => dio.post<dynamic>(
            '/api/auth/sign-in/social',
            data: any(named: 'data'),
          ),
        ).thenThrow(
          DioException(
            requestOptions: RequestOptions(path: '/api/auth/sign-in/social'),
            type: DioExceptionType.badResponse,
            response: Response<dynamic>(
              requestOptions: RequestOptions(path: '/api/auth/sign-in/social'),
              statusCode: 404,
            ),
          ),
        );

        await expectLater(
          () => repository.signInWithGoogle(),
          throwsA(isA<InvalidApiServerException>()),
        );

        when(
          () => dio.post<dynamic>(
            '/api/auth/sign-in/social',
            data: any(named: 'data'),
          ),
        ).thenAnswer(
          (_) async => Response<dynamic>(
            requestOptions: RequestOptions(path: '/api/auth/sign-in/social'),
            statusCode: 200,
            data: '<!doctype html><html><body>Not an API</body></html>',
          ),
        );

        await expectLater(
          () => repository.signInWithGoogle(),
          throwsA(isA<InvalidApiServerException>()),
        );
      },
    );

    test(
      'maps 503 gateway errors to NetworkUnavailableException',
      () async {
        when(() => googleAuthClient.signInAndGetIdToken())
            .thenAnswer((_) async => 'google-id-token');

        when(
          () => dio.post<dynamic>(
            '/api/auth/sign-in/social',
            data: any(named: 'data'),
          ),
        ).thenThrow(
          DioException(
            requestOptions: RequestOptions(path: '/api/auth/sign-in/social'),
            type: DioExceptionType.badResponse,
            response: Response<dynamic>(
              requestOptions: RequestOptions(path: '/api/auth/sign-in/social'),
              statusCode: 503,
            ),
          ),
        );

        await expectLater(
          () => repository.signInWithGoogle(),
          throwsA(isA<NetworkUnavailableException>()),
        );
      },
    );
  });

  group('AuthRepository.getCurrentSession', () {
    test('returns null immediately when no bearer token is stored', () async {
      when(() => storage.readAuthToken()).thenAnswer((_) async => null);

      final user = await repository.getCurrentSession();

      expect(user, isNull);
      verifyNever(() => dio.get<dynamic>(any()));
    });

    test('clears storage and returns null on 401 Unauthorized', () async {
      when(() => storage.readAuthToken()).thenAnswer((_) async => 'expired');
      when(() => storage.clearSession()).thenAnswer((_) async {});
      when(() => dio.get<dynamic>('/api/auth/get-session')).thenThrow(
        DioException(
          requestOptions: RequestOptions(path: '/api/auth/get-session'),
          type: DioExceptionType.badResponse,
          response: Response<dynamic>(
            requestOptions: RequestOptions(path: '/api/auth/get-session'),
            statusCode: 401,
          ),
        ),
      );

      final user = await repository.getCurrentSession();

      expect(user, isNull);
      verify(() => storage.clearSession()).called(1);
    });

    test(
      'returns cached user snapshot on offline cold start instead of logging out',
      () async {
        final cached = AuthUser.fromJson(sampleUserJson);
        when(() => storage.readAuthToken()).thenAnswer((_) async => 'valid-tok');
        when(() => storage.readCachedUserJson())
            .thenAnswer((_) async => jsonEncode(cached.toJson()));
        when(() => dio.get<dynamic>('/api/auth/get-session')).thenThrow(
          DioException(
            requestOptions: RequestOptions(path: '/api/auth/get-session'),
            type: DioExceptionType.connectionError,
          ),
        );

        final user = await repository.getCurrentSession();

        expect(user, cached);
        verifyNever(() => storage.clearSession());
      },
    );
  });

  group('AuthRepository.signOut', () {
    test(
      'signs out native Google SDK and clears local storage even when HTTP request fails',
      () async {
        when(() => storage.readAuthToken()).thenAnswer((_) async => 'tok-123');
        when(
          () => dio.post<dynamic>(
            '/api/auth/sign-out',
            options: any(named: 'options'),
          ),
        ).thenThrow(
          DioException(
            requestOptions: RequestOptions(path: '/api/auth/sign-out'),
            type: DioExceptionType.connectionError,
          ),
        );
        when(() => googleAuthClient.signOut()).thenAnswer((_) async {});
        when(() => storage.clearSession()).thenAnswer((_) async {});

        await repository.signOut();

        verify(() => googleAuthClient.signOut()).called(1);
        verify(() => storage.clearSession()).called(1);
      },
    );
  });
}

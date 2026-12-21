import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/storage/secure_storage_service.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/auth/data/web_auth_launcher.dart';
import 'package:mocktail/mocktail.dart';

class _MockDio extends Mock implements Dio {}

class _MockSecureStorageService extends Mock implements SecureStorageService {}

class _MockWebAuthLauncher extends Mock implements WebAuthLauncher {}

void main() {
  late _MockDio dio;
  late _MockSecureStorageService storage;
  late _MockWebAuthLauncher launcher;
  late AuthRepository repository;

  const sampleUserJson = {
    'id': 'user-1',
    'email': 'ada@example.com',
    'name': 'Ada Lovelace',
    'emailVerified': true,
    'defaultCurrency': 'PHP',
  };

  setUpAll(() {
    registerFallbackValue(Uri.parse('https://api.example.com'));
    registerFallbackValue(Options());
  });

  setUp(() {
    dio = _MockDio();
    storage = _MockSecureStorageService();
    launcher = _MockWebAuthLauncher();
    repository = AuthRepository(
      dio: dio,
      storage: storage,
      webAuthLauncher: launcher,
      apiBaseUrl: 'https://api.example.com',
      mobileScheme: 'jobapptracker',
    );
  });

  group('AuthRepository.signInWithGoogle', () {
    test(
      'exchanges ott, persists set-auth-token header, and returns AuthUser',
      () async {
        when(
          () => launcher.authenticate(
            url: Uri.parse('https://api.example.com/api/auth/mobile/google'),
            callbackUrlScheme: 'jobapptracker',
          ),
        ).thenAnswer(
          (_) async =>
              Uri.parse('jobapptracker://auth/callback?ott=raw-ott-123'),
        );

        when(
          () => dio.post<Map<String, dynamic>>(
            '/api/auth/one-time-token/verify',
            data: {'token': 'raw-ott-123'},
          ),
        ).thenAnswer(
          (_) async => Response<Map<String, dynamic>>(
            requestOptions: RequestOptions(
              path: '/api/auth/one-time-token/verify',
            ),
            statusCode: 200,
            headers: Headers.fromMap({
              'set-auth-token': ['signed-bearer-token'],
            }),
            data: {
              'session': {'token': 'raw-session-token'},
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

    test('throws AuthFlowException when callback contains ?error=', () async {
      when(
        () => launcher.authenticate(
          url: any(named: 'url'),
          callbackUrlScheme: 'jobapptracker',
        ),
      ).thenAnswer(
        (_) async =>
            Uri.parse('jobapptracker://auth/callback?error=access_denied'),
      );

      expect(
        () => repository.signInWithGoogle(),
        throwsA(
          isA<AuthFlowException>().having(
            (e) => e.code,
            'code',
            'access_denied',
          ),
        ),
      );
    });

    test(
      'propagates AuthCancelledException when browser sheet is dismissed',
      () async {
        when(
          () => launcher.authenticate(
            url: any(named: 'url'),
            callbackUrlScheme: 'jobapptracker',
          ),
        ).thenThrow(const AuthCancelledException());

        expect(
          () => repository.signInWithGoogle(),
          throwsA(isA<AuthCancelledException>()),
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

    test('returns cached user snapshot on offline cold start instead of logging out', () async {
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
    });
  });

  group('AuthRepository.signOut', () {
    test(
      'clears local storage even when sign-out HTTP request fails',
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
        when(() => storage.clearSession()).thenAnswer((_) async {});

        await repository.signOut();

        verify(() => storage.clearSession()).called(1);
      },
    );
  });
}

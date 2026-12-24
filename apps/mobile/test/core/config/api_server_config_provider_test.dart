import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/config/api_server_config_provider.dart';
import 'package:mobile/core/config/env.dart';
import 'package:mobile/core/network/dio_provider.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/core/storage/secure_storage_service.dart';
import 'package:mocktail/mocktail.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _MockSecureStorageService extends Mock implements SecureStorageService {}

class _FakeHttpClientAdapter implements HttpClientAdapter {
  _FakeHttpClientAdapter(this._handler);

  final Future<ResponseBody> Function(RequestOptions options) _handler;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) => _handler(options);

  @override
  void close({bool force = false}) {}
}

void main() {
  late _MockSecureStorageService mockSecureStorage;

  setUp(() {
    mockSecureStorage = _MockSecureStorageService();
    when(() => mockSecureStorage.clearSession()).thenAnswer((_) async {});
    when(() => mockSecureStorage.readAuthToken()).thenAnswer((_) async => null);
  });

  group('CustomApiServerUrlNotifier & dioProvider', () {
    test('persists custom URL indefinitely across container restarts, updates Dio baseUrl, and clears session on change', () async {
      SharedPreferences.setMockInitialValues(<String, Object>{});
      final prefs = await SharedPreferences.getInstance();

      final container = ProviderContainer(
        overrides: [
          sharedPreferencesProvider.overrideWithValue(prefs),
          secureStorageServiceProvider.overrideWithValue(mockSecureStorage),
        ],
      );
      addTearDown(container.dispose);

      expect(container.read(customApiServerUrlProvider), isNull);
      expect(container.read(effectiveApiBaseUrlProvider), Env.apiBaseUrl);
      expect(container.read(dioProvider).options.baseUrl, Env.apiBaseUrl);

      final saved = await container
          .read(customApiServerUrlProvider.notifier)
          .setCustomUrl('https://staging.example.com/api/');

      expect(saved, 'https://staging.example.com');
      expect(
        prefs.getString(CustomApiServerUrlNotifier.storageKey),
        'https://staging.example.com',
      );
      expect(
        container.read(effectiveApiBaseUrlProvider),
        'https://staging.example.com',
      );
      expect(
        container.read(dioProvider).options.baseUrl,
        'https://staging.example.com',
      );
      verify(() => mockSecureStorage.clearSession()).called(1);

      // Recreate container simulating cold app restart
      final restartedContainer = ProviderContainer(
        overrides: [
          sharedPreferencesProvider.overrideWithValue(prefs),
          secureStorageServiceProvider.overrideWithValue(mockSecureStorage),
        ],
      );
      addTearDown(restartedContainer.dispose);

      expect(
        restartedContainer.read(customApiServerUrlProvider),
        'https://staging.example.com',
      );
      expect(
        restartedContainer.read(dioProvider).options.baseUrl,
        'https://staging.example.com',
      );

      // Reset to default
      await restartedContainer
          .read(customApiServerUrlProvider.notifier)
          .resetToDefault();

      expect(restartedContainer.read(customApiServerUrlProvider), isNull);
      expect(
        prefs.getString(CustomApiServerUrlNotifier.storageKey),
        isNull,
      );
      expect(
        restartedContainer.read(dioProvider).options.baseUrl,
        Env.apiBaseUrl,
      );
      verify(() => mockSecureStorage.clearSession()).called(1);
    });

    test('ignores tampered insecure stored values and falls back to Env.apiBaseUrl', () async {
      SharedPreferences.setMockInitialValues(<String, Object>{
        CustomApiServerUrlNotifier.storageKey: 'http://evil.example.com',
      });
      final prefs = await SharedPreferences.getInstance();

      final container = ProviderContainer(
        overrides: [
          sharedPreferencesProvider.overrideWithValue(prefs),
          secureStorageServiceProvider.overrideWithValue(mockSecureStorage),
        ],
      );
      addTearDown(container.dispose);

      expect(container.read(customApiServerUrlProvider), isNull);
      expect(container.read(dioProvider).options.baseUrl, Env.apiBaseUrl);
    });
  });

  group('testApiServerConnection', () {
    test('succeeds when GET /api returns a valid { data, meta } JSON envelope', () async {
      RequestOptions? capturedOptions;
      final dio = Dio(BaseOptions(baseUrl: 'https://api.example.com'))
        ..httpClientAdapter = _FakeHttpClientAdapter((options) async {
          capturedOptions = options;
          return ResponseBody.fromString(
            jsonEncode(<String, Object>{
              'data': 'Hello World!',
              'meta': <String, Object>{'timestamp': '2026-01-01T00:00:00.000Z'},
            }),
            200,
            headers: <String, List<String>>{
              Headers.contentTypeHeader: <String>[Headers.jsonContentType],
            },
          );
        });

      final origin = await testApiServerConnection(
        'https://api.example.com/api/',
        dioOverride: dio,
      );

      expect(origin, 'https://api.example.com');
      expect(capturedOptions?.path, '/api');
      expect(capturedOptions?.headers.containsKey('Authorization'), isFalse);
    });

    test('rejects HTML 200 responses with invalidResponse', () async {
      final dio = Dio(BaseOptions(baseUrl: 'https://spa.example.com'))
        ..httpClientAdapter = _FakeHttpClientAdapter((_) async {
          return ResponseBody.fromString(
            '<!doctype html><html><body>SPA</body></html>',
            200,
            headers: <String, List<String>>{
              Headers.contentTypeHeader: <String>['text/html'],
            },
          );
        });

      await expectLater(
        () => testApiServerConnection(
          'https://spa.example.com',
          dioOverride: dio,
        ),
        throwsA(
          isA<ApiServerConnectionException>().having(
            (e) => e.code,
            'code',
            ApiServerConnectionErrorCode.invalidResponse,
          ),
        ),
      );
    });

    test('maps 401 to invalidResponse and 503 to unreachable', () async {
      final unauthorizedDio = Dio(
        BaseOptions(baseUrl: 'https://private.example.com'),
      )..httpClientAdapter = _FakeHttpClientAdapter((_) async {
          return ResponseBody.fromString('Unauthorized', 401);
        });

      await expectLater(
        () => testApiServerConnection(
          'https://private.example.com',
          dioOverride: unauthorizedDio,
        ),
        throwsA(
          isA<ApiServerConnectionException>().having(
            (e) => e.code,
            'code',
            ApiServerConnectionErrorCode.invalidResponse,
          ),
        ),
      );

      final unavailableDio = Dio(
        BaseOptions(baseUrl: 'https://down.example.com'),
      )..httpClientAdapter = _FakeHttpClientAdapter((_) async {
          return ResponseBody.fromString('Service Unavailable', 503);
        });

      await expectLater(
        () => testApiServerConnection(
          'https://down.example.com',
          dioOverride: unavailableDio,
        ),
        throwsA(
          isA<ApiServerConnectionException>().having(
            (e) => e.code,
            'code',
            ApiServerConnectionErrorCode.unreachable,
          ),
        ),
      );
    });
  });
}

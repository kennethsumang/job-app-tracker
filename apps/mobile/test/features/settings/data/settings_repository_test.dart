import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/features/settings/data/models/user_settings.dart';
import 'package:mobile/features/settings/data/settings_repository.dart';
import 'package:mocktail/mocktail.dart';

class _MockDio extends Mock implements Dio {}

void main() {
  late _MockDio dio;
  late SettingsRepository repository;

  const sampleSettingsJson = <String, dynamic>{
    'language': 'en',
    'defaultCurrency': 'PHP',
    'emailNotifications': true,
  };

  setUp(() {
    dio = _MockDio();
    repository = SettingsRepository(dio);
  });

  group('SettingsRepository.getSettings', () {
    test('parses UserSettings from GET /api/settings', () async {
      when(
        () => dio.get<dynamic>(
          '/api/settings',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer(
        (_) async => Response<dynamic>(
          requestOptions: RequestOptions(path: '/api/settings'),
          statusCode: 200,
          data: sampleSettingsJson,
        ),
      );

      final result = await repository.getSettings();

      expect(
        result,
        const UserSettings(
          language: 'en',
          defaultCurrency: 'PHP',
          emailNotifications: true,
        ),
      );
    });

    test('throws UnexpectedApiException on malformed payload', () async {
      when(
        () => dio.get<dynamic>(
          '/api/settings',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer(
        (_) async => Response<dynamic>(
          requestOptions: RequestOptions(path: '/api/settings'),
          statusCode: 200,
          data: <String, dynamic>{'language': 'en'},
        ),
      );

      expect(repository.getSettings(), throwsA(isA<UnexpectedApiException>()));
    });

    test('maps DioException to NetworkUnavailableException', () async {
      when(
        () => dio.get<dynamic>(
          '/api/settings',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenThrow(
        DioException(
          requestOptions: RequestOptions(path: '/api/settings'),
          type: DioExceptionType.connectionError,
        ),
      );

      expect(
        repository.getSettings(),
        throwsA(isA<NetworkUnavailableException>()),
      );
    });
  });

  group('SettingsRepository.updateSettings', () {
    test('sends only non-null fields to PATCH /api/settings', () async {
      Object? capturedData;
      when(
        () => dio.patch<dynamic>(
          '/api/settings',
          data: any(named: 'data'),
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((invocation) async {
        capturedData = invocation.namedArguments[#data];
        return Response<dynamic>(
          requestOptions: RequestOptions(path: '/api/settings'),
          statusCode: 200,
          data: <String, dynamic>{
            'language': 'en',
            'defaultCurrency': 'EUR',
            'emailNotifications': true,
          },
        );
      });

      final updated = await repository.updateSettings(defaultCurrency: 'EUR');

      expect(capturedData, <String, dynamic>{'defaultCurrency': 'EUR'});
      expect(updated.defaultCurrency, 'EUR');
    });
  });
}

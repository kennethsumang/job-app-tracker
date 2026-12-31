import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/network/dio_provider.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/settings/data/models/user_settings.dart';

/// HTTP repository for the `/api/settings` endpoints.
class SettingsRepository {
  SettingsRepository(this._dio);

  static const _basePath = '/api/settings';
  static const _deleteAccountPath = '/api/users/me';

  final Dio _dio;

  /// Fetches the authenticated user's settings from `GET /api/settings`.
  Future<UserSettings> getSettings({CancelToken? cancelToken}) async {
    try {
      final response = await _dio.get<dynamic>(
        _basePath,
        cancelToken: cancelToken,
      );
      return _parseSettings(response.data, 'GET $_basePath');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Partially updates the authenticated user's settings via `PATCH /api/settings`.
  Future<UserSettings> updateSettings({
    String? language,
    String? defaultCurrency,
    SalaryPeriod? defaultSalaryPeriod,
    bool? emailNotifications,
    CancelToken? cancelToken,
  }) async {
    final payload = <String, dynamic>{
      'language': ?language,
      'defaultCurrency': ?defaultCurrency,
      'defaultSalaryPeriod': ?defaultSalaryPeriod?.apiValue,
      'emailNotifications': ?emailNotifications,
    };

    try {
      final response = await _dio.patch<dynamic>(
        _basePath,
        data: payload,
        cancelToken: cancelToken,
      );
      return _parseSettings(response.data, 'PATCH $_basePath');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Requests an email confirmation link to permanently delete the
  /// authenticated user's account and all associated data via
  /// `DELETE /api/users/me`.
  Future<String> deleteAllUserData({CancelToken? cancelToken}) async {
    try {
      final response = await _dio.delete<dynamic>(
        _deleteAccountPath,
        cancelToken: cancelToken,
      );
      final data = response.data;
      if (data is Map<String, dynamic> && data['message'] is String) {
        return data['message'] as String;
      }
      return '';
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  UserSettings _parseSettings(Object? data, String context) {
    if (data is! Map<String, dynamic>) {
      throw UnexpectedApiException(
        'Unexpected response payload from $context.',
      );
    }
    try {
      return UserSettings.fromJson(data);
    } on FormatException catch (error) {
      throw UnexpectedApiException(
        'Malformed response payload from $context.',
        cause: error,
      );
    }
  }
}

final settingsRepositoryProvider = Provider<SettingsRepository>(
  (ref) => SettingsRepository(ref.watch(dioProvider)),
);

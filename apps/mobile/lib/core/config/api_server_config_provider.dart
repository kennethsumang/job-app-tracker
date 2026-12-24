import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/config/api_server_url_validator.dart';
import 'package:mobile/core/config/env.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/core/storage/secure_storage_service.dart';

/// Failure reasons for an on-demand API server connection test.
enum ApiServerConnectionErrorCode {
  unreachable,
  timeout,
  invalidResponse,
  cancelled,
}

/// Thrown when a user-supplied URL fails validation.
class ApiServerUrlValidationException implements Exception {
  const ApiServerUrlValidationException(this.error);

  final ApiServerUrlValidationError error;

  @override
  String toString() => 'ApiServerUrlValidationException($error)';
}

/// Thrown when probing `GET <origin>/api` fails or returns an invalid payload.
class ApiServerConnectionException implements Exception {
  const ApiServerConnectionException(this.code, {this.cause});

  final ApiServerConnectionErrorCode code;
  final Object? cause;

  @override
  String toString() => 'ApiServerConnectionException($code)';
}

/// Manages the persisted custom API server override in [SharedPreferences].
///
/// Stored values are re-validated on every read so corrupted or tampered
/// preferences safely fall back to [Env.apiBaseUrl]. Changing or resetting the
/// effective server clears [SecureStorageService] credentials so Bearer tokens
/// minted by one server are never sent to another.
class CustomApiServerUrlNotifier extends Notifier<String?> {
  static const String storageKey = 'custom_api_server_url';

  @override
  String? build() {
    final prefs = ref.watch(sharedPreferencesProvider);
    final stored = prefs.getString(storageKey);
    return ApiServerUrlValidator.tryNormalize(stored);
  }

  /// Validates, normalizes, and persists [rawUrl] indefinitely until changed
  /// or reset. Returns the normalized server origin.
  Future<String> setCustomUrl(String rawUrl) async {
    final validation = ApiServerUrlValidator.validate(rawUrl);
    if (!validation.isValid) {
      throw ApiServerUrlValidationException(validation.error!);
    }

    final normalized = validation.normalizedUrl!;
    final previousEffective = state ?? Env.apiBaseUrl;
    final prefs = ref.read(sharedPreferencesProvider);
    await prefs.setString(storageKey, normalized);
    state = normalized;

    if (previousEffective != normalized) {
      await ref.read(secureStorageServiceProvider).clearSession();
    }

    return normalized;
  }

  /// Removes any custom override, restoring [Env.apiBaseUrl].
  Future<void> resetToDefault() async {
    final previousEffective = state ?? Env.apiBaseUrl;
    final prefs = ref.read(sharedPreferencesProvider);
    await prefs.remove(storageKey);
    state = null;

    if (previousEffective != Env.apiBaseUrl) {
      await ref.read(secureStorageServiceProvider).clearSession();
    }
  }
}

/// Persisted custom API server origin, or `null` when using [Env.apiBaseUrl].
final customApiServerUrlProvider =
    NotifierProvider<CustomApiServerUrlNotifier, String?>(
      CustomApiServerUrlNotifier.new,
    );

/// Effective API server base origin used by `dioProvider` for every request.
final effectiveApiBaseUrlProvider = Provider<String>(
  (ref) => ref.watch(customApiServerUrlProvider) ?? Env.apiBaseUrl,
);

typedef ApiServerConnectionTester =
    Future<String> Function(String rawUrl, {CancelToken? cancelToken});

/// Injectable on-demand connection tester for `ApiServerSettingsDialog`.
final apiServerConnectionTesterProvider = Provider<ApiServerConnectionTester>(
  (ref) => testApiServerConnection,
);

/// Probes `GET <origin>/api` using an ephemeral [Dio] instance with no
/// `AuthInterceptor` and redirects disabled, verifying both HTTP 2xx and the
/// Job App Tracker `{ data, meta }` JSON envelope.
Future<String> testApiServerConnection(
  String rawUrl, {
  CancelToken? cancelToken,
  Duration timeout = const Duration(seconds: 5),
  Dio? dioOverride,
}) async {
  final validation = ApiServerUrlValidator.validate(rawUrl);
  if (!validation.isValid) {
    throw ApiServerUrlValidationException(validation.error!);
  }

  final normalizedOrigin = validation.normalizedUrl!;
  final dio =
      dioOverride ??
      Dio(
        BaseOptions(
          baseUrl: normalizedOrigin,
          connectTimeout: timeout,
          receiveTimeout: timeout,
          sendTimeout: timeout,
          followRedirects: false,
          headers: const <String, Object>{'Accept': 'application/json'},
        ),
      );

  try {
    final response = await dio.get<dynamic>('/api', cancelToken: cancelToken);
    final statusCode = response.statusCode ?? 0;
    if (statusCode < 200 || statusCode >= 300) {
      throw const ApiServerConnectionException(
        ApiServerConnectionErrorCode.invalidResponse,
      );
    }

    if (!_isApiEnvelope(response.data)) {
      throw const ApiServerConnectionException(
        ApiServerConnectionErrorCode.invalidResponse,
      );
    }

    return normalizedOrigin;
  } on ApiServerConnectionException {
    rethrow;
  } on DioException catch (error) {
    if (error.type == DioExceptionType.cancel) {
      throw ApiServerConnectionException(
        ApiServerConnectionErrorCode.cancelled,
        cause: error,
      );
    }
    if (error.type == DioExceptionType.connectionTimeout ||
        error.type == DioExceptionType.sendTimeout ||
        error.type == DioExceptionType.receiveTimeout) {
      throw ApiServerConnectionException(
        ApiServerConnectionErrorCode.timeout,
        cause: error,
      );
    }
    if (error.type == DioExceptionType.badResponse) {
      final statusCode = error.response?.statusCode;
      if (statusCode == 502 || statusCode == 503 || statusCode == 504) {
        throw ApiServerConnectionException(
          ApiServerConnectionErrorCode.unreachable,
          cause: error,
        );
      }
      throw ApiServerConnectionException(
        ApiServerConnectionErrorCode.invalidResponse,
        cause: error,
      );
    }
    throw ApiServerConnectionException(
      ApiServerConnectionErrorCode.unreachable,
      cause: error,
    );
  } finally {
    if (dioOverride == null) {
      dio.close(force: true);
    }
  }
}

bool _isApiEnvelope(Object? body) {
  Object? decoded = body;
  if (decoded is String) {
    if (decoded.isEmpty) return false;
    try {
      decoded = jsonDecode(decoded);
    } catch (_) {
      return false;
    }
  }
  return decoded is Map &&
      decoded.containsKey('data') &&
      decoded.containsKey('meta');
}

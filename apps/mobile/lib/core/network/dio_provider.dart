import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/config/api_server_config_provider.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/network/auth_interceptor.dart';
import 'package:mobile/core/network/envelope_interceptor.dart';
import 'package:mobile/core/storage/secure_storage_service.dart';

/// Callback registry allowing the auth feature to react to global 401 responses
/// without introducing a `core -> features` import cycle.
final sessionExpiredCallbackProvider =
    NotifierProvider<SessionExpiredCallbackNotifier, Future<void> Function()?>(
      SessionExpiredCallbackNotifier.new,
    );

class SessionExpiredCallbackNotifier
    extends Notifier<Future<void> Function()?> {
  @override
  Future<void> Function()? build() => null;

  void register(Future<void> Function() callback) {
    state = callback;
  }
}

/// Configured [Dio] singleton shared across all repositories.
final dioProvider = Provider<Dio>((ref) {
  final storage = ref.watch(secureStorageServiceProvider);
  final baseUrl = ref.watch(effectiveApiBaseUrlProvider);

  final dio = Dio(
    BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 15),
      sendTimeout: const Duration(seconds: 15),
      contentType: Headers.jsonContentType,
    ),
  );

  dio.interceptors.addAll([
    const EnvelopeInterceptor(),
    AuthInterceptor(
      readToken: storage.readAuthToken,
      onUnauthorized: () async {
        final callback = ref.read(sessionExpiredCallbackProvider);
        if (callback != null) {
          await callback();
        } else {
          await storage.clearSession();
        }
      },
    ),
    InterceptorsWrapper(
      onError: (err, handler) {
        if (err.type == DioExceptionType.connectionError ||
            err.type == DioExceptionType.connectionTimeout) {
          ref.read(connectivityProvider.notifier).reportNetworkFailure();
        }
        handler.next(err);
      },
    ),
  ]);

  ref.onDispose(dio.close);
  return dio;
});

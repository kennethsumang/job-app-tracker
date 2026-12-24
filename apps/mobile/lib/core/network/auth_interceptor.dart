import 'package:dio/dio.dart';

/// Attaches the Better Auth `Authorization: Bearer <token>` header to outgoing
/// API requests and notifies the session layer when a protected endpoint
/// returns `401 Unauthorized`.
class AuthInterceptor extends Interceptor {
  AuthInterceptor({required this.readToken, required this.onUnauthorized});

  final Future<String?> Function() readToken;
  final Future<void> Function() onUnauthorized;

  static const _skipUnauthorizedPaths = [
    '/api/auth/sign-in/social',
    '/api/auth/one-time-token/verify',
    '/api/auth/sign-out',
  ];

  @override
  Future<void> onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    if (!options.headers.containsKey('Authorization')) {
      final token = await readToken();
      if (token != null && token.isNotEmpty) {
        options.headers['Authorization'] = 'Bearer $token';
      }
    }
    handler.next(options);
  }

  @override
  Future<void> onError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final statusCode = err.response?.statusCode;
    final path = err.requestOptions.path;
    final shouldSkip = _skipUnauthorizedPaths.any(path.contains);

    if (statusCode == 401 && !shouldSkip) {
      await onUnauthorized();
    }
    handler.next(err);
  }
}

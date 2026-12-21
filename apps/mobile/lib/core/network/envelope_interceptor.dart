import 'package:dio/dio.dart';

/// Enforces the `job-app-tracker-api` contract:
/// - Ensures every request sends `X-Api-Version: 1` (NestJS header versioning)
///   and `Accept: application/json`.
/// - Unwraps `{ "data": ..., "meta": ... }` envelopes from NestJS's
///   `ResponseInterceptor` while leaving direct `/api/auth/*` responses intact.
class EnvelopeInterceptor extends Interceptor {
  const EnvelopeInterceptor({this.defaultApiVersion = '1'});

  final String defaultApiVersion;

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    options.headers.putIfAbsent('X-Api-Version', () => defaultApiVersion);
    options.headers.putIfAbsent('Accept', () => 'application/json');
    handler.next(options);
  }

  @override
  void onResponse(
    Response<dynamic> response,
    ResponseInterceptorHandler handler,
  ) {
    final body = response.data;
    if (body is Map<String, dynamic> &&
        body.containsKey('data') &&
        body.containsKey('meta')) {
      response.data = body['data'];
    }
    handler.next(response);
  }
}

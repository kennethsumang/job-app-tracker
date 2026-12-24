import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/network/envelope_interceptor.dart';

class _StubHttpClientAdapter implements HttpClientAdapter {
  _StubHttpClientAdapter(this.onFetch);

  final ResponseBody Function(RequestOptions options) onFetch;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    return onFetch(options);
  }

  @override
  void close({bool force = false}) {}
}

void main() {
  group('EnvelopeInterceptor', () {
    test(
      'injects X-Api-Version: 1 and unwraps { data, meta } envelope',
      () async {
        RequestOptions? capturedOptions;
        final dio = Dio(BaseOptions(baseUrl: 'https://api.example.com'));
        dio.interceptors.add(const EnvelopeInterceptor());
        dio.httpClientAdapter = _StubHttpClientAdapter((options) {
          capturedOptions = options;
          return ResponseBody.fromString(
            jsonEncode({
              'data': {'id': 'app-1', 'company': 'Acme'},
              'meta': {'timestamp': '2026-12-21T00:00:00.000Z'},
            }),
            200,
            headers: {
              Headers.contentTypeHeader: [Headers.jsonContentType],
            },
          );
        });

        final response = await dio.get<Map<String, dynamic>>(
          '/api/applications',
        );

        expect(capturedOptions?.headers['X-Api-Version'], '1');
        expect(capturedOptions?.headers['Accept'], 'application/json');
        expect(response.data, {'id': 'app-1', 'company': 'Acme'});
      },
    );

    test('leaves direct Better Auth payloads untouched', () async {
      final dio = Dio(BaseOptions(baseUrl: 'https://api.example.com'));
      dio.interceptors.add(const EnvelopeInterceptor());
      dio.httpClientAdapter = _StubHttpClientAdapter((options) {
        return ResponseBody.fromString(
          jsonEncode({
            'session': {'token': 'tok-123'},
            'user': {'id': 'u-1', 'email': 'a@b.com', 'name': 'Ada'},
          }),
          200,
          headers: {
            Headers.contentTypeHeader: [Headers.jsonContentType],
          },
        );
      });

      final response = await dio.get<Map<String, dynamic>>(
        '/api/auth/get-session',
      );

      expect(response.data?['user'], {
        'id': 'u-1',
        'email': 'a@b.com',
        'name': 'Ada',
      });
    });
  });
}

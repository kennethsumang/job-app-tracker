import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/config/api_server_url_validator.dart';

void main() {
  group('ApiServerUrlValidator', () {
    test('accepts HTTPS origins and normalizes trailing slashes and /api', () {
      final basic = ApiServerUrlValidator.validate('https://api.example.com');
      expect(basic.isValid, isTrue);
      expect(basic.normalizedUrl, 'https://api.example.com');

      final withApiSuffix = ApiServerUrlValidator.validate(
        '  https://API.Example.COM:8443/api/  ',
      );
      expect(withApiSuffix.isValid, isTrue);
      expect(withApiSuffix.normalizedUrl, 'https://api.example.com:8443');

      final defaultPort = ApiServerUrlValidator.validate(
        'https://api.example.com:443/',
      );
      expect(defaultPort.isValid, isTrue);
      expect(defaultPort.normalizedUrl, 'https://api.example.com');
    });

    test('allows HTTP strictly for local/loopback addresses', () {
      for (final url in const <String>[
        'http://localhost:3000',
        'http://127.0.0.1:3000/api',
        'http://[::1]:3000/',
        'http://10.0.2.2:3000',
      ]) {
        final result = ApiServerUrlValidator.validate(url);
        expect(result.isValid, isTrue, reason: 'Expected $url to be valid');
      }
    });

    test('rejects insecure HTTP for remote servers', () {
      final result = ApiServerUrlValidator.validate('http://api.example.com');
      expect(result.isValid, isFalse);
      expect(result.error, ApiServerUrlValidationError.insecureHttp);
    });

    test('rejects empty, oversized, malformed, unsupported protocol, credentials, query/fragment, and subpaths', () {
      expect(
        ApiServerUrlValidator.validate('   ').error,
        ApiServerUrlValidationError.empty,
      );
      expect(
        ApiServerUrlValidator.validate('https://${'a' * 510}.com').error,
        ApiServerUrlValidationError.tooLong,
      );
      expect(
        ApiServerUrlValidator.validate('not a url').error,
        ApiServerUrlValidationError.invalidUrl,
      );
      expect(
        ApiServerUrlValidator.validate('javascript:alert(1)').error,
        ApiServerUrlValidationError.invalidProtocol,
      );
      expect(
        ApiServerUrlValidator.validate('ftp://files.example.com').error,
        ApiServerUrlValidationError.invalidProtocol,
      );
      expect(
        ApiServerUrlValidator.validate('https://user:pass@api.example.com')
            .error,
        ApiServerUrlValidationError.credentialsNotAllowed,
      );
      expect(
        ApiServerUrlValidator.validate('https://api.example.com?x=1').error,
        ApiServerUrlValidationError.queryOrFragmentNotAllowed,
      );
      expect(
        ApiServerUrlValidator.validate('https://api.example.com#frag').error,
        ApiServerUrlValidationError.queryOrFragmentNotAllowed,
      );
      expect(
        ApiServerUrlValidator.validate(
          'https://api.example.com/api/applications',
        ).error,
        ApiServerUrlValidationError.pathNotAllowed,
      );
    });
  });
}

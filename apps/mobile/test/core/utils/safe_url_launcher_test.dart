import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/utils/safe_url_launcher.dart';

void main() {
  group('SafeUrlLauncher.tryParseExternalHttpUri', () {
    test('accepts valid http and https URLs', () {
      expect(
        SafeUrlLauncher.tryParseExternalHttpUri('https://acme.example.com'),
        Uri.parse('https://acme.example.com'),
      );
      expect(
        SafeUrlLauncher.tryParseExternalHttpUri(
          '  http://jobs.acme.com/careers?id=1  ',
        ),
        Uri.parse('http://jobs.acme.com/careers?id=1'),
      );
    });

    test(
      'rejects disallowed schemes, custom app schemes, and malformed input',
      () {
        expect(
          SafeUrlLauncher.tryParseExternalHttpUri('javascript:alert(1)'),
          isNull,
        );
        expect(
          SafeUrlLauncher.tryParseExternalHttpUri('data:text/html,<script>'),
          isNull,
        );
        expect(
          SafeUrlLauncher.tryParseExternalHttpUri('file:///etc/passwd'),
          isNull,
        );
        expect(
          SafeUrlLauncher.tryParseExternalHttpUri('mailto:hr@acme.com'),
          isNull,
        );
        expect(
          SafeUrlLauncher.tryParseExternalHttpUri('tel:+15551234567'),
          isNull,
        );
        expect(
          SafeUrlLauncher.tryParseExternalHttpUri(
            'jobapptracker://auth/callback?ott=abc',
          ),
          isNull,
        );
        expect(SafeUrlLauncher.tryParseExternalHttpUri('acme.com'), isNull);
        expect(SafeUrlLauncher.tryParseExternalHttpUri('https://'), isNull);
        expect(SafeUrlLauncher.tryParseExternalHttpUri(''), isNull);
        expect(SafeUrlLauncher.tryParseExternalHttpUri(null), isNull);
      },
    );
  });
}

import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/errors/auth_error_humanizer.dart';
import 'package:mobile/core/l10n/app_localizations_en.dart';
import 'package:mobile/core/l10n/app_localizations_es.dart';

void main() {
  final en = AppLocalizationsEn();
  final es = AppLocalizationsEs();

  group('humanizeAuthError', () {
    test('maps typed AppExceptions to localized messages', () {
      expect(
        humanizeAuthError(const NetworkUnavailableException(), en),
        en.authErrorNetwork,
      );
      expect(
        humanizeAuthError(const InvalidApiServerException(), en),
        en.authErrorInvalidApiServer,
      );
      expect(
        humanizeAuthError(const RateLimitedException(), en),
        en.authErrorRateLimit,
      );
      expect(
        humanizeAuthError(const UnauthorizedException(), en),
        en.authErrorSessionInvalid,
      );
      expect(
        humanizeAuthError(const ValidationException('Bad payload'), en),
        en.authErrorValidation,
      );
    });

    test(
      'maps OAuth callback and Better Auth codes without leaking raw details',
      () {
        expect(
          humanizeAuthError(const AuthFlowException('access_denied'), en),
          en.authErrorCancelled,
        );
        expect(
          humanizeAuthError(const AuthFlowException('state_mismatch'), en),
          en.authErrorSessionExpired,
        );
        expect(
          humanizeAuthError(
            const AuthFlowException('token_generation_failed'),
            en,
          ),
          en.authErrorSessionExpired,
        );
        expect(
          humanizeAuthError(const AuthFlowException('account_not_linked'), en),
          en.authErrorAccountLink,
        );
        expect(
          humanizeAuthError(
            const AuthFlowException('unable_to_get_user_info'),
            en,
          ),
          en.authErrorUserInfo,
        );
        expect(
          humanizeAuthError(
            const UnexpectedApiException('SQLITE_CONSTRAINT_INTERNAL_SECRET'),
            en,
          ),
          en.loginErrorUnexpected,
        );
      },
    );

    test('supports Spanish localization', () {
      expect(
        humanizeAuthError(const NetworkUnavailableException(), es),
        es.authErrorNetwork,
      );
      expect(
        humanizeAuthError(const InvalidApiServerException(), es),
        es.authErrorInvalidApiServer,
      );
      expect(
        humanizeAuthError(const AuthFlowException('access_denied'), es),
        es.authErrorCancelled,
      );
    });
  });
}

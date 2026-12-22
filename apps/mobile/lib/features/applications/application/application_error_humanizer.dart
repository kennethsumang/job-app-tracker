import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/l10n/app_localizations.dart';

/// Maps typed [AppException] instances to localized, user-safe messages
/// without leaking backend internals, stack traces, or raw HTTP bodies.
String humanizeApplicationError(Object error, AppLocalizations l10n) {
  return switch (error) {
    NetworkUnavailableException() => l10n.applicationErrorNetwork,
    RateLimitedException() => l10n.applicationErrorRateLimit,
    UnauthorizedException() => l10n.applicationErrorUnauthorized,
    ValidationException() => l10n.applicationErrorValidation,
    _ => l10n.applicationErrorUnexpected,
  };
}

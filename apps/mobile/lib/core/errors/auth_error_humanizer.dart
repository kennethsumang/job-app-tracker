import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/l10n/app_localizations.dart';

/// Maps raw auth/API/OAuth error codes and [AppException] instances into
/// localized, user-facing copy without ever leaking backend internals.
///
/// Mirrors `apps/web/src/lib/auth-errors.ts`.
String humanizeAuthError(Object error, AppLocalizations l10n) {
  if (error is NetworkUnavailableException) {
    return l10n.authErrorNetwork;
  }
  if (error is InvalidApiServerException) {
    return l10n.authErrorInvalidApiServer;
  }
  if (error is RateLimitedException) {
    return l10n.authErrorRateLimit;
  }
  if (error is UnauthorizedException) {
    return l10n.authErrorSessionInvalid;
  }
  if (error is ValidationException) {
    return l10n.authErrorValidation;
  }

  final rawMessage = switch (error) {
    AuthFlowException(:final code) => code,
    AppException(:final message) => message,
    String value => value,
    _ => error.toString(),
  };

  return humanizeAuthErrorMessage(rawMessage, l10n);
}

/// Maps a raw error string or OAuth callback `?error=` code to localized copy.
String humanizeAuthErrorMessage(String message, AppLocalizations l10n) {
  final lower = message.toLowerCase();

  if (lower.contains('access_denied')) {
    return l10n.authErrorCancelled;
  }
  if (lower.contains('state_not_found') ||
      lower.contains('state_mismatch') ||
      lower.contains('invalid_state') ||
      lower.contains('token_generation_failed') ||
      lower.contains('session_not_found')) {
    return l10n.authErrorSessionExpired;
  }
  if (lower.contains('oauth_link_error') ||
      lower.contains('account_not_linked')) {
    return l10n.authErrorAccountLink;
  }
  if (lower.contains('unable_to_get_user_info')) {
    return l10n.authErrorUserInfo;
  }
  if (lower.contains('session expired') ||
      lower.contains('refresh token has expired') ||
      lower.contains('invalid refresh token') ||
      lower.contains('token reuse detected')) {
    return l10n.authErrorSessionInvalid;
  }
  if (lower.contains('validation failed')) {
    return l10n.authErrorValidation;
  }
  if (lower.contains('too many') ||
      lower.contains('rate limit') ||
      lower.contains('throttled')) {
    return l10n.authErrorRateLimit;
  }
  if (lower.contains('invalid_api_server')) {
    return l10n.authErrorInvalidApiServer;
  }
  if (lower.contains('socketexception') ||
      lower.contains('connection error') ||
      lower.contains('network')) {
    return l10n.authErrorNetwork;
  }

  // Fallback: never expose raw backend error messages to the end user.
  return l10n.loginErrorUnexpected;
}

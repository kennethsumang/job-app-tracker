/// Compile-time environment configuration injected via `--dart-define-from-file`.
///
/// Never place backend secrets (e.g. `GOOGLE_CLIENT_SECRET`, `BETTER_AUTH_SECRET`)
/// here—mobile binaries are public artifacts. Only per-environment public config
/// belongs in this class.
abstract final class Env {
  static const _rawApiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://localhost:3000',
  );

  static const _rawMobileScheme = String.fromEnvironment(
    'MOBILE_SCHEME',
    defaultValue: 'jobapptracker',
  );

  static const _rawGoogleServerClientId = String.fromEnvironment(
    'GOOGLE_SERVER_CLIENT_ID',
  );

  static const appEnv = String.fromEnvironment(
    'APP_ENV',
    defaultValue: 'development',
  );

  static bool get isProduction => appEnv.toLowerCase() == 'production';

  /// Normalized API origin without trailing slashes (e.g. `http://localhost:3000`).
  static String get apiBaseUrl {
    final trimmed = _rawApiBaseUrl.trim();
    final normalized = _stripTrailingSlashes(
      trimmed.isEmpty ? 'http://localhost:3000' : trimmed,
    );
    if (isProduction && !normalized.startsWith('https://')) {
      throw StateError(
        'API_BASE_URL must use HTTPS in production builds (got: $normalized).',
      );
    }
    return normalized;
  }

  /// Custom URI scheme registered in AndroidManifest.xml and Info.plist.
  static String get mobileScheme {
    final normalized = _rawMobileScheme.trim().toLowerCase();
    return normalized.isEmpty ? 'jobapptracker' : normalized;
  }

  /// Public Google OAuth Web Client ID (same value as `GOOGLE_CLIENT_ID` on
  /// the API), used as `serverClientId` by `google_sign_in` so Google mints an
  /// ID token whose `aud` matches the backend.
  static String get googleServerClientId => _rawGoogleServerClientId.trim();

  static String _stripTrailingSlashes(String value) {
    var end = value.length;
    while (end > 0 && value.codeUnitAt(end - 1) == 47) {
      end -= 1;
    }
    return value.substring(0, end);
  }
}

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

  static String _stripTrailingSlashes(String value) {
    var end = value.length;
    while (end > 0 && value.codeUnitAt(end - 1) == 47) {
      end -= 1;
    }
    return value.substring(0, end);
  }
}

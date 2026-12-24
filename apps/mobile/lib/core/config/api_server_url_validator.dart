/// Validation failure codes for user-supplied API server URLs.
enum ApiServerUrlValidationError {
  empty,
  tooLong,
  invalidUrl,
  invalidProtocol,
  insecureHttp,
  credentialsNotAllowed,
  queryOrFragmentNotAllowed,
  pathNotAllowed,
}

/// Outcome of validating and normalizing an API server URL.
class ApiServerUrlValidationResult {
  const ApiServerUrlValidationResult.valid(this.normalizedUrl) : error = null;

  const ApiServerUrlValidationResult.invalid(this.error) : normalizedUrl = null;

  final String? normalizedUrl;
  final ApiServerUrlValidationError? error;

  bool get isValid => normalizedUrl != null;
}

/// Security-hardened validator and normalizer for custom API server URLs.
///
/// Mirrors `apps/web/src/lib/api-server.ts`:
/// - Requires `https://` for remote servers.
/// - Allows `http://` strictly for local/loopback hosts
///   (`localhost`, `127.0.0.1`, `::1`, `[::1]`, `10.0.2.2`).
/// - Rejects embedded credentials, query strings, fragments, and arbitrary
///   endpoint paths while forgivingly stripping trailing slashes and `/api`.
abstract final class ApiServerUrlValidator {
  static const int maxLength = 512;

  static const Set<String> _allowedHttpLocalHosts = <String>{
    'localhost',
    '127.0.0.1',
    '::1',
    '[::1]',
    '10.0.2.2',
  };

  static final RegExp _controlOrWhitespace = RegExp(r'[\x00-\x1F\x7F\s]');

  static ApiServerUrlValidationResult validate(String raw) {
    final trimmed = raw.trim();
    if (trimmed.isEmpty) {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.empty,
      );
    }

    if (trimmed.length > maxLength) {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.tooLong,
      );
    }

    if (_controlOrWhitespace.hasMatch(trimmed)) {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.invalidUrl,
      );
    }

    final uri = Uri.tryParse(trimmed);
    if (uri == null || !uri.hasScheme) {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.invalidUrl,
      );
    }

    final scheme = uri.scheme.toLowerCase();
    if (scheme != 'https' && scheme != 'http') {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.invalidProtocol,
      );
    }

    if (!uri.hasAuthority || uri.host.isEmpty) {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.invalidUrl,
      );
    }

    if (uri.hasPort && (uri.port <= 0 || uri.port > 65535)) {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.invalidUrl,
      );
    }

    if (uri.userInfo.isNotEmpty) {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.credentialsNotAllowed,
      );
    }

    if (uri.hasQuery || uri.hasFragment) {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.queryOrFragmentNotAllowed,
      );
    }

    final normalizedPath = _stripTrailingSlashes(uri.path);
    if (normalizedPath.isNotEmpty && normalizedPath != '/api') {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.pathNotAllowed,
      );
    }

    final normalizedHost = uri.host.toLowerCase();
    if (scheme == 'http' && !_allowedHttpLocalHosts.contains(normalizedHost)) {
      return const ApiServerUrlValidationResult.invalid(
        ApiServerUrlValidationError.insecureHttp,
      );
    }

    final originUri = Uri(
      scheme: scheme,
      host: normalizedHost,
      port: uri.hasPort ? uri.port : null,
    );

    return ApiServerUrlValidationResult.valid(originUri.origin);
  }

  /// Returns the normalized origin if [raw] is valid, otherwise `null`.
  static String? tryNormalize(String? raw) {
    if (raw == null) return null;
    return validate(raw).normalizedUrl;
  }

  static String _stripTrailingSlashes(String value) {
    var end = value.length;
    while (end > 0 && value.codeUnitAt(end - 1) == 47) {
      end -= 1;
    }
    return value.substring(0, end);
  }
}

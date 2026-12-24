import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:url_launcher/url_launcher.dart';

/// Security-hardened external HTTP/HTTPS URL parser and launcher.
abstract final class SafeUrlLauncher {
  /// Returns a validated `http` or `https` [Uri] with a non-empty host, or
  /// `null` for any disallowed scheme (`javascript:`, `file:`, `data:`,
  /// `intent:`, `mailto:`, `tel:`, custom app schemes) or malformed input.
  static Uri? tryParseExternalHttpUri(String? raw) {
    final trimmed = raw?.trim() ?? '';
    if (trimmed.isEmpty) return null;

    final uri = Uri.tryParse(trimmed);
    if (uri == null) return null;

    final scheme = uri.scheme.toLowerCase();
    if (scheme != 'http' && scheme != 'https') return null;
    if (uri.host.isEmpty) return null;

    return uri;
  }

  /// Opens [uri] strictly in an external browser application (`LaunchMode.externalApplication`).
  static Future<bool> openExternal(Uri uri) async {
    final scheme = uri.scheme.toLowerCase();
    if ((scheme != 'http' && scheme != 'https') || uri.host.isEmpty) {
      return false;
    }
    try {
      return await launchUrl(uri, mode: LaunchMode.externalApplication);
    } catch (_) {
      return false;
    }
  }
}

/// Injectable external URL launcher for deterministic widget testing.
final externalUrlLauncherProvider = Provider<Future<bool> Function(Uri uri)>(
  (ref) => SafeUrlLauncher.openExternal,
);

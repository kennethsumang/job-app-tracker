import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_web_auth_2/flutter_web_auth_2.dart';
import 'package:mobile/core/errors/app_exception.dart';

/// Injectable interface for launching the OS system authentication browser
/// (`ASWebAuthenticationSession` on iOS / Chrome Custom Tabs on Android).
abstract interface class WebAuthLauncher {
  Future<Uri> authenticate({
    required Uri url,
    required String callbackUrlScheme,
  });
}

class FlutterWebAuthLauncher implements WebAuthLauncher {
  const FlutterWebAuthLauncher();

  @override
  Future<Uri> authenticate({
    required Uri url,
    required String callbackUrlScheme,
  }) async {
    try {
      final result = await FlutterWebAuth2.authenticate(
        url: url.toString(),
        callbackUrlScheme: callbackUrlScheme,
      );
      return Uri.parse(result);
    } on PlatformException catch (error) {
      if (_isUserCancellation(error)) {
        throw const AuthCancelledException();
      }
      throw AuthFlowException(error.message ?? error.code, cause: error);
    }
  }

  bool _isUserCancellation(PlatformException error) {
    final code = error.code.toUpperCase();
    final message = (error.message ?? '').toLowerCase();
    return code == 'CANCELED' ||
        code == 'CANCELLED' ||
        message.contains('user canceled') ||
        message.contains('user cancelled');
  }
}

final webAuthLauncherProvider = Provider<WebAuthLauncher>(
  (ref) => const FlutterWebAuthLauncher(),
);

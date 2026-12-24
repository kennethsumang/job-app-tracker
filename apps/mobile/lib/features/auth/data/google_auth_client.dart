import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:mobile/core/config/env.dart';
import 'package:mobile/core/errors/app_exception.dart';

/// Injectable wrapper around the native OS Google Sign-In SDK (`google_sign_in`)
/// so authentication flows can be unit-tested deterministically.
abstract interface class GoogleAuthClient {
  /// Launches the native Google account picker and returns a verified Google
  /// OIDC `idToken` targeting the backend's Web OAuth Client ID.
  ///
  /// Throws [AuthCancelledException] when the user dismisses the picker.
  Future<String> signInAndGetIdToken();

  /// Clears any cached native Google Sign-In account selection (best-effort).
  Future<void> signOut();
}

/// Production [GoogleAuthClient] backed by `google_sign_in` v7 (`GoogleSignIn.instance`).
class NativeGoogleAuthClient implements GoogleAuthClient {
  NativeGoogleAuthClient({String? serverClientId})
    : _serverClientId = (serverClientId ?? Env.googleServerClientId).trim();

  final String _serverClientId;
  Future<void>? _initFuture;

  Future<void> _ensureInitialized() {
    if (_serverClientId.isEmpty) {
      throw const AuthFlowException('missing_google_server_client_id');
    }
    final existing = _initFuture;
    if (existing != null) return existing;

    final future = GoogleSignIn.instance.initialize(
      serverClientId: _serverClientId,
    );
    _initFuture = future.catchError((Object error, StackTrace stack) {
      // Allow retry if initialization failed transiently.
      _initFuture = null;
      Error.throwWithStackTrace(error, stack);
    });
    return _initFuture!;
  }

  @override
  Future<String> signInAndGetIdToken() async {
    try {
      await _ensureInitialized();
      final account = await GoogleSignIn.instance.authenticate();
      final idToken = account.authentication.idToken;
      if (idToken == null || idToken.isEmpty) {
        throw const AuthFlowException('missing_id_token');
      }
      return idToken;
    } on AuthCancelledException {
      rethrow;
    } on AuthFlowException {
      rethrow;
    } on GoogleSignInException catch (error) {
      if (error.code == GoogleSignInExceptionCode.canceled ||
          error.code == GoogleSignInExceptionCode.interrupted) {
        throw const AuthCancelledException();
      }
      throw AuthFlowException(
        error.description ?? error.code.name,
        cause: error,
      );
    }
  }

  @override
  Future<void> signOut() async {
    if (_initFuture == null) return;
    try {
      await _initFuture;
      await GoogleSignIn.instance.signOut();
    } catch (_) {
      // Best-effort: never block local session cleanup.
    }
  }
}

final googleAuthClientProvider = Provider<GoogleAuthClient>(
  (ref) => NativeGoogleAuthClient(),
);

import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/config/api_server_config_provider.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/network/dio_provider.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';

/// Global authentication lifecycle state watched by `GoRouter` and screens.
sealed class AuthState {
  const AuthState();
}

final class AuthInitializing extends AuthState {
  const AuthInitializing();
}

final class AuthUnauthenticated extends AuthState {
  const AuthUnauthenticated({this.sessionExpired = false});

  final bool sessionExpired;
}

final class AuthAuthenticated extends AuthState {
  const AuthAuthenticated(this.user);

  final AuthUser user;
}

class AuthNotifier extends Notifier<AuthState> {
  bool _signingOut = false;

  @override
  AuthState build() {
    // Register global 401 session-expiry hook on Dio without creating a
    // core -> features import cycle.
    Future.microtask(() {
      if (!ref.mounted) return;
      ref
          .read(sessionExpiredCallbackProvider.notifier)
          .register(handleSessionExpired);
    });

    // Re-validate session automatically when connectivity returns after an
    // offline period.
    ref.listen<ConnectivityStatus>(connectivityProvider, (previous, next) {
      if (previous == ConnectivityStatus.offline &&
          next != ConnectivityStatus.offline &&
          state is AuthAuthenticated) {
        unawaited(refreshSession());
      }
    });

    unawaited(_hydrateInitialSession());
    return const AuthInitializing();
  }

  Future<void> _hydrateInitialSession() async {
    try {
      final user = await ref.read(authRepositoryProvider).getCurrentSession();
      if (!ref.mounted) return;
      if (user != null) {
        state = AuthAuthenticated(user);
      } else {
        state = const AuthUnauthenticated();
      }
    } catch (_) {
      if (!ref.mounted) return;
      state = const AuthUnauthenticated();
    }
  }

  /// Refreshes the active session against `/api/auth/get-session`.
  Future<void> refreshSession() async {
    try {
      final user = await ref.read(authRepositoryProvider).getCurrentSession();
      if (!ref.mounted) return;
      if (user != null) {
        state = AuthAuthenticated(user);
      } else {
        state = const AuthUnauthenticated(sessionExpired: true);
      }
    } catch (_) {
      // Preserve current state on transient errors.
    }
  }

  /// Transitions immediately to authenticated state after Google OAuth completes.
  void setAuthenticated(AuthUser user) {
    state = AuthAuthenticated(user);
  }

  /// Clears any stale session-expired banner flag while unauthenticated
  /// (e.g. after switching API servers or starting a fresh sign-in).
  void clearSessionExpired() {
    if (state case AuthUnauthenticated(sessionExpired: true)) {
      state = const AuthUnauthenticated();
    }
  }

  /// Handles global 401 responses from protected API endpoints.
  Future<void> handleSessionExpired() async {
    if (state is AuthUnauthenticated) return;
    await ref.read(authRepositoryProvider).signOut();
    if (!ref.mounted) return;
    state = const AuthUnauthenticated(sessionExpired: true);
  }

  /// Signs the user out cleanly and returns to `/sign-in`.
  Future<void> signOut() async {
    if (_signingOut) return;
    _signingOut = true;
    try {
      await ref.read(authRepositoryProvider).signOut();
      if (!ref.mounted) return;
      state = const AuthUnauthenticated();
    } finally {
      _signingOut = false;
    }
  }
}

final authNotifierProvider = NotifierProvider<AuthNotifier, AuthState>(
  AuthNotifier.new,
);

/// UI state specifically for the Google Sign-In button & inline error banner.
class GoogleSignInState {
  const GoogleSignInState({this.isSubmitting = false, this.error});

  final bool isSubmitting;
  final Object? error;

  GoogleSignInState copyWith({
    bool? isSubmitting,
    Object? error,
    bool clearError = false,
  }) {
    return GoogleSignInState(
      isSubmitting: isSubmitting ?? this.isSubmitting,
      error: clearError ? null : (error ?? this.error),
    );
  }
}

class GoogleSignInNotifier extends Notifier<GoogleSignInState> {
  bool _inFlightLock = false;

  @override
  GoogleSignInState build() => const GoogleSignInState();

  /// Initiates Better Auth Google OAuth with synchronous double-tap prevention
  /// and an online-first reachability pre-check.
  Future<void> signInWithGoogle() async {
    if (_inFlightLock || state.isSubmitting) return;
    _inFlightLock = true;
    ref.read(authNotifierProvider.notifier).clearSessionExpired();
    state = const GoogleSignInState(isSubmitting: true);

    try {
      final isOnline = ref.read(isOnlineProvider);
      if (!isOnline) {
        final recovered = await ref
            .read(connectivityProvider.notifier)
            .recheck();
        if (!recovered) {
          throw const NetworkUnavailableException();
        }
      }

      await _verifyConfiguredApiServer();

      final user = await ref.read(authRepositoryProvider).signInWithGoogle();
      if (!ref.mounted) return;
      state = const GoogleSignInState();
      ref.read(authNotifierProvider.notifier).setAuthenticated(user);
    } on AuthCancelledException {
      // User dismissed the system browser sheet manually: return to clean idle.
      if (!ref.mounted) return;
      state = const GoogleSignInState();
    } catch (error) {
      if (!ref.mounted) return;
      state = GoogleSignInState(isSubmitting: false, error: error);
    } finally {
      _inFlightLock = false;
    }
  }

  /// Confirms the configured API server is reachable and responds as a Job App
  /// Tracker API before launching Google Sign-In or sending a Google ID token.
  Future<void> _verifyConfiguredApiServer() async {
    final baseUrl = ref.read(effectiveApiBaseUrlProvider);
    final tester = ref.read(apiServerConnectionTesterProvider);
    try {
      await tester(baseUrl);
    } on ApiServerConnectionException catch (error) {
      switch (error.code) {
        case ApiServerConnectionErrorCode.unreachable:
        case ApiServerConnectionErrorCode.timeout:
          throw NetworkUnavailableException(
            'Unable to reach API server.',
            error,
          );
        case ApiServerConnectionErrorCode.invalidResponse:
          throw InvalidApiServerException(
            'Configured server is not a valid Job App Tracker API.',
            error,
          );
        case ApiServerConnectionErrorCode.cancelled:
          throw const AuthCancelledException();
      }
    } on ApiServerUrlValidationException catch (error) {
      throw InvalidApiServerException(
        'Configured API server URL is invalid.',
        error,
      );
    }
  }

  void clearError() {
    if (state.error != null) {
      state = state.copyWith(clearError: true);
    }
  }
}

final googleSignInProvider =
    NotifierProvider<GoogleSignInNotifier, GoogleSignInState>(
      GoogleSignInNotifier.new,
    );

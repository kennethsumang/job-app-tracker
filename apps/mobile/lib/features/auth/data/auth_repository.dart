import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/config/env.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/network/dio_provider.dart';
import 'package:mobile/core/storage/secure_storage_service.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/auth/data/web_auth_launcher.dart';

/// Coordinates Better Auth's mobile OAuth 2.0 flow (`mobileOAuthPlugin`),
/// one-time-token verification, session hydration, and sign-out.
class AuthRepository {
  AuthRepository({
    required this._dio,
    required this._storage,
    required this._webAuthLauncher,
    String? apiBaseUrl,
    String? mobileScheme,
  }) : _apiBaseUrl = apiBaseUrl ?? Env.apiBaseUrl,
       _mobileScheme = mobileScheme ?? Env.mobileScheme;

  final Dio _dio;
  final SecureStorageService _storage;
  final WebAuthLauncher _webAuthLauncher;
  final String _apiBaseUrl;
  final String _mobileScheme;

  /// Launches `/api/auth/mobile/google` in the system browser, receives
  /// `<scheme>://auth/callback?ott=<token>`, and exchanges `ott` for a Better
  /// Auth signed Bearer token via `POST /api/auth/one-time-token/verify`.
  Future<AuthUser> signInWithGoogle() async {
    final authUrl = Uri.parse('$_apiBaseUrl/api/auth/mobile/google');
    final callbackUri = await _webAuthLauncher.authenticate(
      url: authUrl,
      callbackUrlScheme: _mobileScheme,
    );

    final callbackError = callbackUri.queryParameters['error'];
    if (callbackError != null && callbackError.isNotEmpty) {
      throw AuthFlowException(callbackError);
    }

    final ott = callbackUri.queryParameters['ott'];
    if (ott == null || ott.isEmpty) {
      throw const AuthFlowException('token_generation_failed');
    }

    try {
      final response = await _dio.post<Map<String, dynamic>>(
        '/api/auth/one-time-token/verify',
        data: {'token': ott},
      );

      final data = response.data;
      if (data == null) {
        throw const UnexpectedApiException('Empty response from token verify.');
      }

      final bearerToken = _extractBearerToken(response, data);
      if (bearerToken == null || bearerToken.isEmpty) {
        throw const AuthFlowException('session_not_found');
      }

      final user = _parseUser(data['user']);
      await _storage.writeAuthToken(bearerToken);
      await _storage.writeCachedUserJson(jsonEncode(user.toJson()));
      return user;
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Hydrates the current user session from `/api/auth/get-session`.
  ///
  /// - Returns `null` when no token is stored.
  /// - Clears storage and returns `null` when the API reports `401` or an
  ///   empty session.
  /// - If the device is offline on cold start, returns the last cached
  ///   [AuthUser] snapshot so authenticated users are not unexpectedly logged
  ///   out while offline.
  Future<AuthUser?> getCurrentSession() async {
    final token = await _storage.readAuthToken();
    if (token == null || token.isEmpty) {
      return null;
    }

    try {
      final response = await _dio.get<dynamic>('/api/auth/get-session');
      final data = response.data;

      if (data is! Map<String, dynamic> || data['user'] == null) {
        await _storage.clearSession();
        return null;
      }

      final user = _parseUser(data['user']);
      await _storage.writeCachedUserJson(jsonEncode(user.toJson()));
      return user;
    } on DioException catch (error) {
      final mapped = mapDioException(error);
      if (mapped is UnauthorizedException) {
        await _storage.clearSession();
        return null;
      }
      if (mapped is NetworkUnavailableException) {
        return _readCachedUser();
      }
      rethrow;
    }
  }

  /// Revokes the active Better Auth session on the server (best-effort) and
  /// unconditionally wipes local Keychain/Keystore credentials.
  Future<void> signOut() async {
    try {
      final token = await _storage.readAuthToken();
      if (token != null && token.isNotEmpty) {
        await _dio.post<dynamic>(
          '/api/auth/sign-out',
          options: Options(
            sendTimeout: const Duration(seconds: 5),
            receiveTimeout: const Duration(seconds: 5),
          ),
        );
      }
    } catch (_) {
      // Always clear local session even if the server cannot be reached.
    } finally {
      await _storage.clearSession();
    }
  }

  String? _extractBearerToken(
    Response<Map<String, dynamic>> response,
    Map<String, dynamic> body,
  ) {
    final headerToken = response.headers.value('set-auth-token');
    if (headerToken != null && headerToken.isNotEmpty) {
      return headerToken;
    }
    final session = body['session'];
    if (session is Map<String, dynamic>) {
      final sessionToken = session['token'];
      if (sessionToken is String && sessionToken.isNotEmpty) {
        return sessionToken;
      }
    }
    return null;
  }

  AuthUser _parseUser(Object? rawUser) {
    if (rawUser is! Map<String, dynamic>) {
      throw const UnexpectedApiException('Missing user payload in session.');
    }
    return AuthUser.fromJson(rawUser);
  }

  Future<AuthUser?> _readCachedUser() async {
    final raw = await _storage.readCachedUserJson();
    if (raw == null || raw.isEmpty) return null;
    try {
      final decoded = jsonDecode(raw);
      if (decoded is Map<String, dynamic>) {
        return AuthUser.fromJson(decoded);
      }
    } catch (_) {
      // Ignore corrupted cache snapshot.
    }
    return null;
  }
}

final authRepositoryProvider = Provider<AuthRepository>(
  (ref) => AuthRepository(
    dio: ref.watch(dioProvider),
    storage: ref.watch(secureStorageServiceProvider),
    webAuthLauncher: ref.watch(webAuthLauncherProvider),
  ),
);

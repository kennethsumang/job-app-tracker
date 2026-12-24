import 'dart:convert';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/network/dio_provider.dart';
import 'package:mobile/core/storage/secure_storage_service.dart';
import 'package:mobile/features/auth/data/google_auth_client.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';

/// Coordinates native Google Sign-In (`google_sign_in` ID token exchange with
/// Better Auth's `POST /api/auth/sign-in/social`), session hydration, and
/// sign-out.
class AuthRepository {
  AuthRepository({
    required this._dio,
    required this._storage,
    required this._googleAuthClient,
  });

  final Dio _dio;
  final SecureStorageService _storage;
  final GoogleAuthClient _googleAuthClient;

  /// Prompts the native OS Google account picker, sends the returned ID token
  /// to `POST /api/auth/sign-in/social`, persists the signed Better Auth
  /// Bearer token, and returns the authenticated [AuthUser].
  Future<AuthUser> signInWithGoogle() async {
    final idToken = await _googleAuthClient.signInAndGetIdToken();

    try {
      final response = await _dio.post<dynamic>(
        '/api/auth/sign-in/social',
        data: <String, dynamic>{
          'provider': 'google',
          'idToken': <String, dynamic>{'token': idToken},
        },
      );

      final data = response.data;
      if (data is! Map<String, dynamic>) {
        throw const InvalidApiServerException();
      }

      final rawUser = data['user'];
      final bearerToken = _extractBearerToken(response, data);
      if (bearerToken == null || bearerToken.isEmpty) {
        if (rawUser is Map<String, dynamic>) {
          throw const AuthFlowException('session_not_found');
        }
        throw const InvalidApiServerException();
      }

      if (rawUser is! Map<String, dynamic>) {
        throw const InvalidApiServerException();
      }

      final user = _parseUser(rawUser);
      await _storage.writeAuthToken(bearerToken);
      await _storage.writeCachedUserJson(jsonEncode(user.toJson()));
      return user;
    } on DioException catch (error) {
      throw _mapSignInDioException(error);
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

  /// Revokes the active Better Auth session on the server (best-effort),
  /// clears the native Google Sign-In selection, and unconditionally wipes
  /// local Keychain/Keystore credentials.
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
      await _googleAuthClient.signOut();
      await _storage.clearSession();
    }
  }

  AppException _mapSignInDioException(DioException error) {
    if (error.type == DioExceptionType.badCertificate) {
      return NetworkUnavailableException('TLS certificate error.', error);
    }
    if (error.type == DioExceptionType.badResponse) {
      final statusCode = error.response?.statusCode;
      if (statusCode == 404 || statusCode == 405) {
        return InvalidApiServerException(
          'Endpoint not found ($statusCode).',
          error,
        );
      }
      if (statusCode == 502 || statusCode == 503 || statusCode == 504) {
        return NetworkUnavailableException(
          'API server unavailable ($statusCode).',
          error,
        );
      }
    }
    return mapDioException(error);
  }

  String? _extractBearerToken(
    Response<dynamic> response,
    Map<String, dynamic> body,
  ) {
    final headerToken = response.headers.value('set-auth-token');
    if (headerToken != null && headerToken.isNotEmpty) {
      return headerToken;
    }
    final topLevelToken = body['token'];
    if (topLevelToken is String && topLevelToken.isNotEmpty) {
      return topLevelToken;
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
    googleAuthClient: ref.watch(googleAuthClientProvider),
  ),
);

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

/// Hardware-backed encrypted storage for sensitive session credentials
/// (iOS Keychain / Android Keystore).
class SecureStorageService {
  SecureStorageService(this._storage);

  static const _authTokenKey = 'better_auth_bearer_token';
  static const _cachedUserKey = 'better_auth_cached_user';

  final FlutterSecureStorage _storage;

  Future<String?> readAuthToken() => _storage.read(key: _authTokenKey);

  Future<void> writeAuthToken(String token) =>
      _storage.write(key: _authTokenKey, value: token);

  Future<String?> readCachedUserJson() => _storage.read(key: _cachedUserKey);

  Future<void> writeCachedUserJson(String userJson) =>
      _storage.write(key: _cachedUserKey, value: userJson);

  Future<void> clearSession() async {
    await Future.wait([
      _storage.delete(key: _authTokenKey),
      _storage.delete(key: _cachedUserKey),
    ]);
  }
}

final flutterSecureStorageProvider = Provider<FlutterSecureStorage>(
  (ref) => const FlutterSecureStorage(
    iOptions: IOSOptions(
      accessibility: KeychainAccessibility.first_unlock_this_device,
    ),
    aOptions: AndroidOptions(),
  ),
);

final secureStorageServiceProvider = Provider<SecureStorageService>(
  (ref) => SecureStorageService(ref.watch(flutterSecureStorageProvider)),
);

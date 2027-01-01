import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class TokenManager {
  static String? _token;
  static String? _refreshToken;
  static String? _userId;
  static const _storage = FlutterSecureStorage();
  static const _key = 'jwt_token';
  static const _refreshKey = 'refresh_token';
  static const _userIdKey = 'auth_user_id';

  static String? get token => _token;
  static String? get refreshToken => _refreshToken;
  static String? get userId => _userId;

  static Future<void> init() async {
    _token = await _storage.read(key: _key);
    _refreshToken = await _storage.read(key: _refreshKey);
    _userId = await _storage.read(key: _userIdKey);
  }

  /// Guarda la sesión. Los valores nulos conservan lo ya guardado, así la
  /// renovación no necesita repetir el `userId`.
  static Future<void> save(
    String token, {
    String? refreshToken,
    String? userId,
  }) async {
    _token = token;
    _refreshToken = refreshToken ?? _refreshToken;
    _userId = userId ?? _userId;
    await _storage.write(key: _key, value: _token);
    await _storage.write(key: _refreshKey, value: _refreshToken);
    await _storage.write(key: _userIdKey, value: _userId);
  }

  static Future<void> clear() async {
    _token = null;
    _refreshToken = null;
    _userId = null;
    await _storage.delete(key: _key);
    await _storage.delete(key: _refreshKey);
    await _storage.delete(key: _userIdKey);
  }

  static bool get hasToken => _token != null && _token!.isNotEmpty;
}

import 'package:dio/dio.dart';
import '../../config/api_constants.dart';
import 'token_manager.dart';

enum RefreshResult {
  /// Hay un token de acceso nuevo.
  refreshed,

  /// El servidor rechazó la sesión: hay que volver a iniciar sesión.
  rejected,

  /// No se pudo consultar (sin red, servidor caído): la sesión se conserva.
  unavailable,
}

/// Renueva el token de acceso (dura 15 min) con el refresh token (7 días).
class SessionRefresher {
  SessionRefresher({Dio? dio})
      : _dio = dio ??
            Dio(
              BaseOptions(
                baseUrl: ApiConstants.baseUrl,
                connectTimeout: const Duration(seconds: 10),
                receiveTimeout: const Duration(seconds: 10),
              ),
            );

  static final SessionRefresher instance = SessionRefresher();

  final Dio _dio;
  Future<RefreshResult>? _inFlight;

  /// El backend revoca el refresh token al usarlo, así que las peticiones que
  /// fallan a la vez deben compartir una única renovación.
  Future<RefreshResult> refresh() {
    return _inFlight ??= _refresh().whenComplete(() => _inFlight = null);
  }

  Future<RefreshResult> _refresh() async {
    final refreshToken = TokenManager.refreshToken;
    final userId = TokenManager.userId;
    if (refreshToken == null || userId == null) return RefreshResult.rejected;

    try {
      final response = await _dio.post(
        ApiConstants.refreshToken,
        data: {'userId': userId, 'refreshToken': refreshToken},
      );
      final data = response.data['data'];
      await TokenManager.save(
        data['accessToken'] as String,
        refreshToken: data['refreshToken'] as String?,
      );
      return RefreshResult.refreshed;
    } on DioException catch (e) {
      final status = e.response?.statusCode;
      return status == 401 || status == 400
          ? RefreshResult.rejected
          : RefreshResult.unavailable;
    } catch (_) {
      return RefreshResult.unavailable;
    }
  }
}

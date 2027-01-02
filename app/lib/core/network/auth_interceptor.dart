import 'package:dio/dio.dart';
import '../auth/session_refresher.dart';
import '../auth/token_manager.dart';

/// Agrega el token a cada petición y, ante un 401, renueva la sesión y
/// reintenta una vez. Solo cierra la sesión si el servidor la rechaza.
class AuthInterceptor extends Interceptor {
  AuthInterceptor({
    required this.dio,
    required this.onSessionExpired,
    SessionRefresher? refresher,
  }) : _refresher = refresher ?? SessionRefresher.instance;

  final Dio dio;
  final void Function() onSessionExpired;
  final SessionRefresher _refresher;

  static const _retriedKey = 'auth_retried';

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    final token = TokenManager.token;
    if (token != null && token.isNotEmpty) {
      options.headers['Authorization'] = 'Bearer $token';
    }
    handler.next(options);
  }

  @override
  Future<void> onError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final options = err.requestOptions;
    // Un 401 en /auth/* son credenciales incorrectas, no una sesión vencida.
    if (err.response?.statusCode != 401 ||
        options.path.startsWith('/auth/') ||
        options.extra[_retriedKey] == true) {
      return handler.next(err);
    }

    // Si otra petición ya renovó mientras esta viajaba, basta con reintentar.
    final current = TokenManager.token;
    final alreadyRenewed = current != null &&
        options.headers['Authorization'] != 'Bearer $current';
    final result =
        alreadyRenewed ? RefreshResult.refreshed : await _refresher.refresh();

    if (result == RefreshResult.rejected) {
      await TokenManager.clear();
      onSessionExpired();
      return handler.next(err);
    }
    if (result == RefreshResult.unavailable) return handler.next(err);

    options.extra[_retriedKey] = true;
    // Un FormData ya enviado no se puede reutilizar.
    final data = options.data;
    if (data is FormData) options.data = data.clone();
    try {
      handler.resolve(await dio.fetch<dynamic>(options));
    } on DioException catch (e) {
      handler.next(e);
    }
  }
}

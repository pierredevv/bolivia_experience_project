import 'dart:convert';
import 'dart:typed_data';
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:bolivia_experience/core/auth/session_refresher.dart';
import 'package:bolivia_experience/core/auth/token_manager.dart';
import 'package:bolivia_experience/core/network/auth_interceptor.dart';

/// Servidor falso: acepta solo el token vigente y rota el refresh token.
class _FakeApi implements HttpClientAdapter {
  String validAccess = 'access-2';
  String validRefresh = 'refresh-1';
  int refreshCalls = 0;
  bool refreshOffline = false;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    await Future<void>.delayed(const Duration(milliseconds: 10));
    if (options.path == '/auth/refresh') {
      refreshCalls++;
      if (refreshOffline) {
        throw DioException.connectionError(
          requestOptions: options,
          reason: 'sin red',
        );
      }
      if (options.data['refreshToken'] != validRefresh ||
          options.data['userId'] != 'user-1') {
        return _json(401, {});
      }
      validRefresh = 'refresh-2';
      return _json(200, {
        'data': {'accessToken': validAccess, 'refreshToken': validRefresh},
      });
    }
    final ok = options.headers['Authorization'] == 'Bearer $validAccess';
    return _json(ok ? 200 : 401, {'ok': ok});
  }

  ResponseBody _json(int status, Object body) => ResponseBody.fromString(
        jsonEncode(body),
        status,
        headers: {
          Headers.contentTypeHeader: [Headers.jsonContentType],
        },
      );

  @override
  void close({bool force = false}) {}
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  late _FakeApi api;
  late Dio dio;
  late int expired;

  setUp(() async {
    FlutterSecureStorage.setMockInitialValues({});
    await TokenManager.clear();
    await TokenManager.save(
      'access-1',
      refreshToken: 'refresh-1',
      userId: 'user-1',
    );
    api = _FakeApi();
    expired = 0;
    dio = Dio(BaseOptions(baseUrl: 'http://api.test'))..httpClientAdapter = api;
    final refreshDio = Dio(BaseOptions(baseUrl: 'http://api.test'))
      ..httpClientAdapter = api;
    dio.interceptors.add(
      AuthInterceptor(
        dio: dio,
        onSessionExpired: () => expired++,
        refresher: SessionRefresher(dio: refreshDio),
      ),
    );
  });

  test('renueva el token vencido y reintenta sin cerrar la sesión', () async {
    final response = await dio.get<dynamic>('/reservations/me');

    expect(response.statusCode, 200);
    expect(TokenManager.token, 'access-2');
    expect(TokenManager.refreshToken, 'refresh-2');
    expect(TokenManager.userId, 'user-1');
    expect(expired, 0);
  });

  test('varias peticiones a la vez comparten una sola renovación', () async {
    final responses = await Future.wait([
      dio.get<dynamic>('/a'),
      dio.get<dynamic>('/b'),
      dio.get<dynamic>('/c'),
    ]);

    expect(responses.map((r) => r.statusCode), everyElement(200));
    expect(api.refreshCalls, 1);
  });

  test('cierra la sesión si el servidor rechaza el refresh token', () async {
    api.validRefresh = 'otro';

    await expectLater(dio.get<dynamic>('/a'), throwsA(isA<DioException>()));
    expect(TokenManager.hasToken, false);
    expect(expired, 1);
  });

  test('sin red conserva la sesión', () async {
    api.refreshOffline = true;

    await expectLater(dio.get<dynamic>('/a'), throwsA(isA<DioException>()));
    expect(TokenManager.token, 'access-1');
    expect(expired, 0);
  });

  test('no entra en bucle si el token nuevo también es rechazado', () async {
    api.validAccess = 'access-2';
    dio.interceptors.insert(
      0,
      InterceptorsWrapper(
        onRequest: (options, handler) {
          api.validAccess = 'inalcanzable-${api.refreshCalls}';
          handler.next(options);
        },
      ),
    );

    await expectLater(dio.get<dynamic>('/a'), throwsA(isA<DioException>()));
    expect(api.refreshCalls, 1);
  });

  test('un 401 al iniciar sesión no intenta renovar', () async {
    await expectLater(
      dio.post<dynamic>('/auth/login'),
      throwsA(isA<DioException>()),
    );
    expect(api.refreshCalls, 0);
    expect(TokenManager.hasToken, true);
  });
}

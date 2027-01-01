import 'dart:convert';
import 'dart:typed_data';
import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:bolivia_experience/features/chat/data/chat_service.dart';

/// Adapter falso que devuelve el envelope real del backend
/// ({success, data, timestamp} — ver TransformInterceptor), sin red.
class _FakeAdapter implements HttpClientAdapter {
  _FakeAdapter(this.body);

  final Map<String, dynamic> body;

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    return ResponseBody.fromString(
      jsonEncode(body),
      200,
      headers: {'content-type': ['application/json']},
    );
  }

  @override
  void close({bool force = false}) {}
}

void main() {
  group('ChatService.sendMessage', () {
    test('desenvuelve el envelope {success, data, timestamp} del backend', () async {
      final dio = Dio(BaseOptions(baseUrl: 'https://example.test'));
      dio.httpClientAdapter = _FakeAdapter({
        'success': true,
        'data': {
          'reply': 'Hola! ¿Querés que te arme esto directamente en la app?',
          'conversationId': 'conv-123',
        },
        'timestamp': '2026-10-04T00:00:00.000Z',
      });

      final service = ChatService(dio);
      final reply = await service.sendMessage('hola');

      // Antes del fix, esto llegaba vacío porque se leía el envelope
      // completo en vez de response.data['data'].
      expect(reply.reply, 'Hola! ¿Querés que te arme esto directamente en la app?');
      expect(reply.conversationId, 'conv-123');
    });
  });
}

import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:bolivia_experience/core/network/dio_provider.dart';
import 'package:bolivia_experience/features/efemerides/presentation/widgets/efemerides_card.dart';

/// Responde como la API, con el sobre `{ success, data }`.
class _FakeApi implements HttpClientAdapter {
  final int status;
  final List<Map<String, dynamic>> items;
  final requests = <Uri>[];

  _FakeApi({this.status = 200, this.items = const []});

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    requests.add(options.uri);
    return ResponseBody.fromString(
      jsonEncode({
        'success': status == 200,
        'data': {'date': '2027-09-24', 'city': 'santa-cruz', 'items': items},
      }),
      status,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    );
  }

  @override
  void close({bool force = false}) {}
}

Future<void> _pump(WidgetTester tester, _FakeApi api) async {
  final dio = Dio(BaseOptions(baseUrl: 'http://test'))..httpClientAdapter = api;
  await tester.pumpWidget(
    ProviderScope(
      overrides: [dioProvider.overrideWithValue(dio)],
      child: const MaterialApp(home: Scaffold(body: EfemeridesCard())),
    ),
  );
  // pumpAndSettle no espera a dio, que despacha con temporizadores.
  for (var i = 0; i < 10; i++) {
    await tester.pump(const Duration(milliseconds: 20));
  }
}

void main() {
  const grito = {
    'title': 'Grito libertario de Santa Cruz',
    'description': 'Levantamiento contra el dominio español.',
    'year': 1810,
  };
  const sinAnio = {
    'title': 'Año Nuevo Andino',
    'description': 'Solsticio de invierno.',
    'year': null,
  };

  setUp(() => SharedPreferences.setMockInitialValues({}));

  testWidgets('muestra la fecha de la API y cada efeméride', (tester) async {
    await _pump(tester, _FakeApi(items: [grito, sinAnio]));

    expect(find.text('El día de hoy · 24 de septiembre'), findsOneWidget);
    expect(find.text('Grito libertario de Santa Cruz'), findsOneWidget);
    expect(find.text('1810 · hace 217 años'), findsOneWidget);
    expect(find.text('Año Nuevo Andino'), findsOneWidget);
    expect(find.textContaining('hace'), findsOneWidget);
  });

  testWidgets('pide la ciudad elegida por el usuario', (tester) async {
    SharedPreferences.setMockInitialValues({
      'selected_weather_city': 'cobija',
    });
    final api = _FakeApi(items: [grito]);
    await _pump(tester, api);

    expect(api.requests.last.path, '/efemerides/today');
    expect(api.requests.last.queryParameters, {'city': 'cobija'});
  });

  testWidgets('no ocupa lugar sin efemérides ni con error', (tester) async {
    for (final api in [_FakeApi(), _FakeApi(status: 500, items: [grito])]) {
      await _pump(tester, api);
      expect(api.requests, isNotEmpty);
      expect(tester.getSize(find.byType(EfemeridesCard)).height, 0);
      await tester.pumpWidget(const SizedBox());
    }
  });
}

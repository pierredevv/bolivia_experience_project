import 'dart:convert';
import 'dart:typed_data';

import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:bolivia_experience/core/network/dio_provider.dart';
import 'package:bolivia_experience/features/ar/data/ar_geometry.dart';
import 'package:bolivia_experience/features/ar/presentation/providers/ar_provider.dart';
import 'package:bolivia_experience/features/ar/presentation/screens/ar_screen.dart';
import 'package:bolivia_experience/features/ar/presentation/widgets/ar_camera_view.dart';

class _FakeApi implements HttpClientAdapter {
  int status;
  final List<Map<String, dynamic>> points;
  final requests = <Uri>[];

  _FakeApi(this.points, {this.status = 200});

  @override
  Future<ResponseBody> fetch(
    RequestOptions options,
    Stream<Uint8List>? requestStream,
    Future<void>? cancelFuture,
  ) async {
    requests.add(options.uri);
    return ResponseBody.fromString(
      jsonEncode({'success': status == 200, 'data': points}),
      status,
      headers: {
        Headers.contentTypeHeader: [Headers.jsonContentType],
      },
    );
  }

  @override
  void close({bool force = false}) {}
}

/// Teléfono vertical; la cámara mira al norte o al sur magnético.
final _north = CameraPose([1, 0, 0, 0, 0, -1, 0, 1, 0]);
final _south = CameraPose([-1, 0, 0, 0, 0, 1, 0, 1, 0]);

const ArPosition _user =
    (latitude: -17.7833, longitude: -63.1821, accuracy: 5.0);

/// A 500 m y justo en el norte magnético, 13,7° al oeste del verdadero.
const _ahead = {
  'id': 'a',
  'title': 'Catedral',
  'description': 'Se consagró en 1915.',
  'source': 'Libro de historia',
  'latitude': -17.778937,
  'longitude': -63.183219,
  'placeId': 'p1',
};

Future<void> _pump(
  WidgetTester tester,
  _FakeApi api, {
  Stream<ArPosition>? position,
  Stream<ArOrientation>? orientation,
}) async {
  final dio = Dio(BaseOptions(baseUrl: 'http://test'))..httpClientAdapter = api;
  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        dioProvider.overrideWithValue(dio),
        arCameraViewProvider.overrideWithValue(const SizedBox.expand()),
        arPositionProvider
            .overrideWith((ref) => position ?? Stream.value(_user)),
        arOrientationProvider.overrideWith(
          (ref) =>
              orientation ?? Stream.value((pose: _north, accuracy: -1.0)),
        ),
      ],
      child: const MaterialApp(home: ArScreen()),
    ),
  );
  for (var i = 0; i < 10; i++) {
    await tester.pump(const Duration(milliseconds: 20));
  }
}

void main() {
  final list = find.byType(ListTile);

  testWidgets('lo que está al frente sale centrado y abre su historia',
      (tester) async {
    final api = _FakeApi([_ahead]);
    await _pump(tester, api);

    expect(api.requests.single.path, '/ar-places/nearby');
    expect(api.requests.single.queryParameters,
        {'latitude': '-17.7833', 'longitude': '-63.1821', 'radius': '3000'});

    // Uno en la imagen y otro en la lista.
    expect(find.text('Catedral'), findsNWidgets(2));
    final width = tester.getSize(find.byType(Scaffold)).width;
    final label = find.byKey(const ValueKey('a'));
    expect(tester.getCenter(label).dx, closeTo(width / 2, 5));
    expect(find.text('500 m'), findsNWidgets(2));

    await tester.tap(label);
    await tester.pumpAndSettle();
    expect(find.text('Se consagró en 1915.'), findsOneWidget);
    expect(find.text('Fuente: Libro de historia'), findsOneWidget);
    expect(find.text('Ver lugar'), findsOneWidget);
  });

  testWidgets('lo que está detrás sale solo en la lista', (tester) async {
    await _pump(tester, _FakeApi([_ahead]),
        orientation: Stream.value((pose: _south, accuracy: -1.0)));

    expect(find.byKey(const ValueKey('a')), findsNothing);
    expect(list, findsOneWidget);
    expect(find.bySemanticsLabel(RegExp('Detrás')), findsOneWidget);
  });

  testWidgets('dentro del error del GPS dice que estás ahí', (tester) async {
    await _pump(
      tester,
      _FakeApi([
        {..._ahead, 'latitude': -17.7834, 'longitude': -63.1821}
      ]),
    );

    expect(find.text('Estás aquí'), findsOneWidget);
    expect(find.byKey(const ValueKey('a')), findsNothing);
  });

  testWidgets('sin brújula queda la lista', (tester) async {
    await _pump(tester, _FakeApi([_ahead]),
        orientation: Stream.error(UnsupportedError('x')));

    expect(find.textContaining('no tiene brújula'), findsOneWidget);
    expect(list, findsOneWidget);
    expect(find.byKey(const ValueKey('a')), findsNothing);
  });

  testWidgets('pide calibrar una brújula imprecisa', (tester) async {
    await _pump(tester, _FakeApi([_ahead]),
        orientation: Stream.value((pose: _north, accuracy: 0.8)));
    expect(find.textContaining('Brújula imprecisa'), findsOneWidget);
  });

  testWidgets('sin permiso de ubicación lo explica y no llama a la API',
      (tester) async {
    final api = _FakeApi([_ahead]);
    await _pump(
      tester,
      api,
      position: Stream.error(
          const ArLocationException(ArLocationProblem.deniedForever)),
    );

    expect(find.textContaining('Permití el acceso'), findsOneWidget);
    expect(find.text('Abrir ajustes'), findsOneWidget);
    expect(api.requests, isEmpty);
  });

  testWidgets('avisa si no hay puntos cerca', (tester) async {
    await _pump(tester, _FakeApi([]));
    expect(find.textContaining('a menos de 3 km'), findsOneWidget);
  });

  testWidgets('si la API falla se puede reintentar', (tester) async {
    final api = _FakeApi([_ahead], status: 500);
    await _pump(tester, api);
    expect(find.textContaining('Revisá tu conexión'), findsOneWidget);

    api.status = 200;
    await tester.tap(find.text('Reintentar'));
    for (var i = 0; i < 10; i++) {
      await tester.pump(const Duration(milliseconds: 20));
    }
    expect(list, findsOneWidget);
  });

  testWidgets('solo vuelve a consultar al alejarse 500 m', (tester) async {
    ArPosition north(double degrees) => (
          latitude: _user.latitude + degrees,
          longitude: _user.longitude,
          accuracy: 5,
        );
    Stream<ArPosition> walk() async* {
      yield _user;
      await Future<void>.delayed(const Duration(milliseconds: 40));
      yield north(0.003); // 334 m
      await Future<void>.delayed(const Duration(milliseconds: 40));
      yield north(0.006); // 667 m
    }

    final api = _FakeApi([_ahead]);
    await _pump(tester, api, position: walk());
    expect(api.requests, hasLength(2));
  });
}

import 'dart:math' as math;
import 'dart:ui';

import 'package:flutter_rotation_sensor/flutter_rotation_sensor.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:bolivia_experience/features/ar/data/ar_geometry.dart';
import 'package:bolivia_experience/features/ar/presentation/providers/ar_provider.dart';

/// Lo que entrega el plugin con el teléfono vertical mirando a [heading] e
/// inclinado [tilt] grados hacia el cielo.
CameraPose _pose(double heading, {double tilt = 0}) {
  final pitch = (90 + tilt) * math.pi / 180 / 2;
  final yaw = -heading * math.pi / 180 / 2;
  // Primero se levanta el teléfono (eje X) y después se gira (eje vertical).
  final x = math.sin(pitch), w = math.cos(pitch);
  final z = math.sin(yaw), c = math.cos(yaw);
  return poseFromEvent(OrientationEvent(
    quaternion: Quaternion(c * x, z * x, z * w, c * w),
    accuracy: -1,
    timestamp: 0,
  ));
}

void main() {
  const screen = Size(400, 800);

  test('la declinación coincide con el modelo WMM 2025', () {
    final date = DateTime.utc(2027);
    const expected = {
      'Santa Cruz': (-17.7833, -63.1821, -13.73),
      'La Paz': (-16.5, -68.15, -10.0),
      'Cobija': (-11.03, -68.77, -10.73),
      'Tarija': (-21.53, -64.73, -11.35),
      'Puerto Suárez': (-18.96, -57.8, -17.3),
      'Uyuni': (-20.46, -66.83, -9.91),
    };
    expected.forEach((city, v) {
      expect(magneticDeclination(v.$1, v.$2, date), closeTo(v.$3, 0.2),
          reason: city);
    });
    expect(
      magneticDeclination(-17.7833, -63.1821, DateTime.utc(2029, 11, 24)),
      closeTo(-14.34, 0.2),
    );
  });

  test('el rumbo va desde el norte en sentido horario', () {
    expect(bearing(-17, -63, -16, -63), closeTo(0, 0.01));
    expect(bearing(-17, -63, -17, -62), closeTo(90, 0.2));
    expect(bearing(-17, -63, -18, -63), closeTo(180, 0.01));
    expect(bearing(-17, -63, -17, -64), closeTo(270, 0.2));
  });

  test('normalizeDegrees elige el giro más corto', () {
    expect(normalizeDegrees(350), -10);
    expect(normalizeDegrees(-350), 10);
    expect(normalizeDegrees(180), 180);
    expect(normalizeDegrees(-170), -170);
  });

  group('CameraPose con la convención del plugin', () {
    for (final heading in [0.0, 90.0, 200.0, 315.0]) {
      test('mirando a $heading°, lo que está al frente sale en el centro', () {
        final pose = _pose(heading);
        final center = pose.project(heading, screen)!;
        expect(center.dx, closeTo(200, 0.5));
        expect(center.dy, closeTo(400, 0.5));
        expect(pose.project(heading + 15, screen)!.dx, greaterThan(250));
        expect(pose.project(heading - 15, screen)!.dx, lessThan(150));
        expect(pose.project(heading + 180, screen), isNull);
        expect(normalizeDegrees(pose.heading! - heading), closeTo(0, 0.1));
      });
    }

    test('al inclinar el teléfono hacia el cielo el horizonte baja', () {
      expect(_pose(0, tilt: 10).project(0, screen)!.dy, greaterThan(450));
      expect(_pose(0, tilt: -10).project(0, screen)!.dy, lessThan(350));
    });

    test('el borde de la imagen corresponde al ángulo de visión', () {
      final edge = _pose(0, tilt: CameraPose.fieldOfView / 2);
      expect(edge.project(0, screen)!.dy, closeTo(800, 1));
    });

    test('apuntando al suelo no hay rumbo', () {
      expect(_pose(0, tilt: -90).heading, isNull);
    });
  });

  test('stackLabels sube solo las etiquetas que se tapan', () {
    const label = Size(100, 50);
    expect(
      stackLabels(const [
        Offset(200, 400),
        Offset(220, 410), // tapa a la primera
        Offset(240, 400), // tapa a las dos
        Offset(350, 400), // libre
      ], label),
      const [
        Offset(200, 400),
        Offset(220, 350),
        Offset(240, 300),
        Offset(350, 400),
      ],
    );
  });
}

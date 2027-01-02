import 'dart:math' as math;
import 'dart:ui';

double _rad(double degrees) => degrees * math.pi / 180;
double _deg(double radians) => radians * 180 / math.pi;

/// Lleva un ángulo a (-180, 180]: negativo = a la izquierda.
double normalizeDegrees(double degrees) {
  final d = degrees % 360; // en Dart siempre está en [0, 360)
  return d > 180 ? d - 360 : d;
}

/// Rumbo desde un punto a otro, en grados desde el norte verdadero.
double bearing(double lat1, double lon1, double lat2, double lon2) {
  final dLon = _rad(lon2 - lon1);
  final y = math.sin(dLon) * math.cos(_rad(lat2));
  final x = math.cos(_rad(lat1)) * math.sin(_rad(lat2)) -
      math.sin(_rad(lat1)) * math.cos(_rad(lat2)) * math.cos(dLon);
  return _deg(math.atan2(y, x)) % 360;
}

/// Cuántos grados se aparta la brújula del norte verdadero (negativo = oeste).
///
/// Ajuste por mínimos cuadrados del modelo WMM 2025 entre 9° y 23° S y 57° y
/// 70° O, con error menor a 0,2°. El modelo vale hasta 2030; después hay que
/// repetir el ajuste. Android no corrige la brújula por su cuenta.
double magneticDeclination(double latitude, double longitude, DateTime date) {
  final x = latitude.clamp(-23.0, -9.0) + 17;
  final y = longitude.clamp(-70.0, -57.0) + 64;
  final years = date.difference(DateTime.utc(2027)).inDays / 365.25;
  return -13.28471 -
      0.23826 * x -
      0.77005 * y -
      0.20181 * years +
      0.01049 * x * x +
      0.01245 * x * y +
      0.01132 * y * y;
}

/// Hacia dónde mira la cámara trasera.
///
/// [rotation] lleva del teléfono al mundo, por filas. Teléfono: X a la derecha,
/// Y hacia arriba de la pantalla, Z hacia quien la mira. Mundo: X al este, Y al
/// norte magnético, Z al cielo.
class CameraPose {
  final List<double> rotation;

  CameraPose(this.rotation) : assert(rotation.length == 9);

  /// Ángulo de visión del lado largo de la imagen. El plugin de cámara no lo
  /// informa: es el de una cámara principal común (equivalente a 26 mm).
  static const fieldOfView = 67.0;

  /// Dónde cae en la pantalla un punto del horizonte, o null si queda detrás.
  /// Puede caer fuera de [size]. [azimuth] es magnético, en grados.
  Offset? project(double azimuth, Size size) {
    final east = math.sin(_rad(azimuth));
    final north = math.cos(_rad(azimuth));
    final right = rotation[0] * east + rotation[3] * north;
    final up = rotation[1] * east + rotation[4] * north;
    final depth = -(rotation[2] * east + rotation[5] * north);
    if (depth < 0.01) return null;

    // La imagen cubre la pantalla: su lado largo puede sobresalir.
    final longSide = math.max(size.height, size.width * 16 / 9);
    final focal = longSide / 2 / math.tan(_rad(fieldOfView) / 2);
    return Offset(
      size.width / 2 + focal * right / depth,
      size.height / 2 - focal * up / depth,
    );
  }

  /// Rumbo magnético de la cámara, o null si apunta casi al suelo o al cielo.
  double? get heading {
    final east = -rotation[2];
    final north = -rotation[5];
    if (east * east + north * north < 0.1) return null;
    return _deg(math.atan2(east, north)) % 360;
  }
}

/// Sube las etiquetas que taparían a otra anterior. [centers] va del punto más
/// cercano al más lejano, así el más cercano conserva su sitio.
List<Offset> stackLabels(List<Offset> centers, Size label) {
  final placed = <Offset>[];
  for (var center in centers) {
    bool overlaps(Offset other) =>
        (other.dx - center.dx).abs() < label.width &&
        (other.dy - center.dy).abs() < label.height;
    while (placed.any(overlaps)) {
      final lowest = placed.where(overlaps).map((o) => o.dy).reduce(math.min);
      center = Offset(center.dx, lowest - label.height);
    }
    placed.add(center);
  }
  return placed;
}

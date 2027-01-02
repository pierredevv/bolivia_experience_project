import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_rotation_sensor/flutter_rotation_sensor.dart';
import 'package:geolocator/geolocator.dart';
import 'package:bolivia_experience/core/services/location_service.dart';
import 'package:bolivia_experience/features/ar/data/ar_geometry.dart';
import 'package:bolivia_experience/features/ar/data/ar_places_service.dart';

enum ArLocationProblem { disabled, denied, deniedForever }

class ArLocationException implements Exception {
  final ArLocationProblem problem;
  const ArLocationException(this.problem);
}

/// Posición del usuario; `accuracy` es el error en metros.
typedef ArPosition = ({double latitude, double longitude, double accuracy});

/// Orientación de la cámara; `accuracy` es el error de la brújula en radianes,
/// o -1 si el teléfono no lo informa.
typedef ArOrientation = ({CameraPose pose, double accuracy});

final arPositionProvider = StreamProvider.autoDispose<ArPosition>((ref) async* {
  if (!await Geolocator.isLocationServiceEnabled()) {
    throw const ArLocationException(ArLocationProblem.disabled);
  }
  var permission = await Geolocator.checkPermission();
  if (permission == LocationPermission.denied) {
    permission = await Geolocator.requestPermission();
  }
  if (permission == LocationPermission.deniedForever) {
    throw const ArLocationException(ArLocationProblem.deniedForever);
  }
  if (permission == LocationPermission.denied) {
    throw const ArLocationException(ArLocationProblem.denied);
  }
  yield* Geolocator.getPositionStream(
    locationSettings: const LocationSettings(
      accuracy: LocationAccuracy.best,
      distanceFilter: 3,
    ),
  ).map(
    (p) => (latitude: p.latitude, longitude: p.longitude, accuracy: p.accuracy),
  );
});

/// Desde dónde se pidieron los puntos: cambia solo al alejarse 500 m, para no
/// consultar la API con cada lectura del GPS.
class ArOriginNotifier extends AutoDisposeNotifier<ArPosition?> {
  @override
  ArPosition? build() {
    ref.listen(arPositionProvider, (_, next) {
      final position = next.valueOrNull;
      if (position == null) return;
      final origin = state;
      if (origin == null ||
          LocationService.calculateDistance(
                origin.latitude,
                origin.longitude,
                position.latitude,
                position.longitude,
              ) >
              500) {
        state = position;
      }
    });
    return ref.read(arPositionProvider).valueOrNull;
  }
}

final arOriginProvider =
    NotifierProvider.autoDispose<ArOriginNotifier, ArPosition?>(
        ArOriginNotifier.new);

/// Puntos cercanos, o null mientras no hay ubicación.
final arPointsProvider =
    FutureProvider.autoDispose<List<ArPoint>?>((ref) async {
  final origin = ref.watch(arOriginProvider);
  if (origin == null) return null;
  return ref
      .watch(arPlacesServiceProvider)
      .getNearby(origin.latitude, origin.longitude);
});

final arOrientationProvider = StreamProvider.autoDispose<ArOrientation>((ref) {
  if (!RotationSensor.isPlatformSupported) {
    throw UnsupportedError('Sin sensor de orientación');
  }
  RotationSensor.samplingPeriod = const Duration(milliseconds: 33);
  // Ejes fijos al teléfono: la pantalla de RA se bloquea en vertical.
  RotationSensor.coordinateSystem = CoordinateSystem.device();
  return RotationSensor.orientationStream.map(
    (event) => (pose: poseFromEvent(event), accuracy: event.accuracy),
  );
});

CameraPose poseFromEvent(OrientationEvent event) {
  final m = event.rotationMatrix;
  return CameraPose([for (var i = 0; i < 9; i++) m[i]]);
}

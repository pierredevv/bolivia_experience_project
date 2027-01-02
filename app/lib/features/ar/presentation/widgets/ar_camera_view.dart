import 'package:camera/camera.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';

/// Se reemplaza en los tests, donde no hay cámara.
final arCameraViewProvider = Provider<Widget>((ref) => const ArCameraView());

/// Imagen de la cámara trasera a pantalla completa. No graba ni envía nada.
class ArCameraView extends StatefulWidget {
  const ArCameraView({super.key});

  @override
  State<ArCameraView> createState() => _ArCameraViewState();
}

class _ArCameraViewState extends State<ArCameraView>
    with WidgetsBindingObserver {
  CameraController? _controller;
  String? _error;
  bool _permissionDenied = false;
  bool _openedSettings = false;

  /// Cambia en cada arranque o parada: descarta un arranque que quedó viejo.
  int _session = 0;
  bool _starting = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    _start();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _session++;
    _controller?.dispose();
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.inactive) {
      // El diálogo del permiso también pasa por aquí, aún sin controlador.
      final controller = _controller;
      if (controller == null) return;
      _session++;
      setState(() => _controller = null);
      controller.dispose();
    } else if (state == AppLifecycleState.resumed &&
        _controller == null &&
        !_starting &&
        // Tras un rechazo no se vuelve a preguntar solo.
        (_error == null || _openedSettings)) {
      _start();
    }
  }

  Future<void> _start() async {
    final session = ++_session;
    _starting = true;
    _openedSettings = false;
    setState(() => _error = null);

    CameraController? controller;
    String? error;
    var denied = false;
    try {
      final cameras = await availableCameras();
      final back = cameras
          .where((c) => c.lensDirection == CameraLensDirection.back)
          .firstOrNull;
      if (back == null) {
        error = 'Este dispositivo no tiene cámara trasera.';
      } else {
        controller = CameraController(
          back,
          ResolutionPreset.high,
          enableAudio: false,
        );
        await controller.initialize();
      }
    } on CameraException catch (e) {
      denied = e.code.startsWith('CameraAccess');
      error = denied
          ? 'Para ver los lugares sobre la imagen, permití el uso de la cámara.'
          : 'No se pudo abrir la cámara.';
    } catch (_) {
      // Plataformas sin cámara, como el escritorio.
      error = 'No se pudo abrir la cámara.';
    }

    if (session == _session) _starting = false;
    if (!mounted || session != _session || error != null) {
      await controller?.dispose();
      if (!mounted || session != _session) return;
      setState(() {
        _error = error;
        _permissionDenied = denied;
      });
      return;
    }
    setState(() => _controller = controller);
  }

  @override
  Widget build(BuildContext context) {
    final controller = _controller;
    final preview = controller?.value.previewSize;
    if (controller != null && preview != null) {
      return ClipRect(
        child: FittedBox(
          fit: BoxFit.cover,
          // previewSize viene en horizontal y la pantalla está en vertical.
          child: SizedBox(
            width: preview.height,
            height: preview.width,
            child: CameraPreview(controller),
          ),
        ),
      );
    }

    final error = _error;
    if (error == null) return const SizedBox.expand();
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.no_photography_outlined,
                size: 48, color: Colors.white70),
            const SizedBox(height: 12),
            Text(
              error,
              textAlign: TextAlign.center,
              style: const TextStyle(color: Colors.white),
            ),
            const SizedBox(height: 12),
            OutlinedButton(
              onPressed: _start,
              style: OutlinedButton.styleFrom(foregroundColor: Colors.white),
              child: const Text('Reintentar'),
            ),
            if (_permissionDenied)
              TextButton(
                onPressed: () {
                  _openedSettings = true;
                  Geolocator.openAppSettings();
                },
                style: TextButton.styleFrom(foregroundColor: Colors.white),
                child: const Text('Abrir ajustes'),
              ),
          ],
        ),
      ),
    );
  }
}

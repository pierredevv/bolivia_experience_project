import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:geolocator/geolocator.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:bolivia_experience/config/colors.dart';
import 'package:bolivia_experience/core/services/location_service.dart';
import 'package:bolivia_experience/features/ar/data/ar_geometry.dart';
import 'package:bolivia_experience/features/ar/data/ar_places_service.dart';
import 'package:bolivia_experience/features/ar/presentation/providers/ar_provider.dart';
import 'package:bolivia_experience/features/ar/presentation/widgets/ar_camera_view.dart';

/// Un punto visto desde donde está el usuario.
class _Target {
  final ArPoint point;
  final double distance;

  /// Rumbo magnético, el mismo norte que usa la brújula del teléfono.
  final double azimuth;

  /// Demasiado cerca para que el GPS sepa en qué dirección queda.
  final bool isHere;

  const _Target(this.point, this.distance, this.azimuth, this.isHere);
}

/// Del más cercano al más lejano, con la posición actual.
final _targetsProvider = Provider.autoDispose<List<_Target>>((ref) {
  final position = ref.watch(arPositionProvider).valueOrNull;
  final points = ref.watch(arPointsProvider).valueOrNull;
  if (position == null || points == null) return const [];

  final (:latitude, :longitude, :accuracy) = position;
  final declination = magneticDeclination(latitude, longitude, DateTime.now());
  final targets = [
    for (final p in points)
      () {
        final distance = LocationService.calculateDistance(
            latitude, longitude, p.latitude, p.longitude);
        return _Target(
          p,
          distance,
          bearing(latitude, longitude, p.latitude, p.longitude) - declination,
          distance <= math.max(15, accuracy),
        );
      }(),
  ];
  return targets..sort((a, b) => a.distance.compareTo(b.distance));
});

class ArScreen extends ConsumerStatefulWidget {
  const ArScreen({super.key});

  @override
  ConsumerState<ArScreen> createState() => _ArScreenState();
}

class _ArScreenState extends ConsumerState<ArScreen> {
  @override
  void initState() {
    super.initState();
    SystemChrome.setPreferredOrientations([DeviceOrientation.portraitUp]);
  }

  @override
  void dispose() {
    SystemChrome.setPreferredOrientations(const []);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        title: const Text('Realidad aumentada'),
        backgroundColor: Colors.black45,
        foregroundColor: Colors.white,
        elevation: 0,
      ),
      body: Stack(
        fit: StackFit.expand,
        children: [
          ref.watch(arCameraViewProvider),
          const _Labels(),
          const Align(alignment: Alignment.bottomCenter, child: _Panel()),
        ],
      ),
    );
  }
}

/// Etiquetas sobre la imagen. Se redibuja con cada lectura de la brújula.
class _Labels extends ConsumerWidget {
  static const _size = Size(170, 56);

  const _Labels();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final pose = ref.watch(arOrientationProvider).valueOrNull?.pose;
    final targets = ref.watch(_targetsProvider).where((t) => !t.isHere);
    if (pose == null) return const SizedBox.shrink();

    return LayoutBuilder(
      builder: (context, constraints) {
        final screen = constraints.biggest;
        final visible = <_Target>[];
        final centers = <Offset>[];
        for (final target in targets) {
          final center = pose.project(target.azimuth, screen);
          if (center == null ||
              center.dx < 0 ||
              center.dx > screen.width ||
              center.dy < 0 ||
              center.dy > screen.height) {
            continue;
          }
          visible.add(target);
          centers.add(center);
        }
        final positions = stackLabels(centers, _size);

        return Stack(
          children: [
            // El más cercano va al final para quedar encima.
            for (var i = visible.length - 1; i >= 0; i--)
              Positioned.fromRect(
                key: ValueKey(visible[i].point.id),
                rect: Rect.fromCenter(
                  center: positions[i],
                  width: _size.width,
                  height: _size.height,
                ),
                child: _Label(target: visible[i]),
              ),
          ],
        );
      },
    );
  }
}

class _Label extends StatelessWidget {
  final _Target target;

  const _Label({required this.target});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.all(3),
      child: Material(
        color: AppColors.brandDark.withValues(alpha: 0.85),
        borderRadius: BorderRadius.circular(12),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: () => _showDetail(context, target),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10),
            child: Row(
              children: [
                const Icon(Icons.account_balance_rounded,
                    size: 18, color: AppColors.brandGold),
                const SizedBox(width: 8),
                Expanded(
                  child: MediaQuery.withClampedTextScaling(
                    maxScaleFactor: 1.2,
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          target.point.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          LocationService.formatDistance(target.distance),
                          style: const TextStyle(
                              color: Colors.white70, fontSize: 12),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Lista por cercanía, o la explicación de por qué no hay nada que mostrar.
class _Panel extends ConsumerWidget {
  const _Panel();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Container(
      width: double.infinity,
      constraints: BoxConstraints(
        maxHeight: MediaQuery.sizeOf(context).height * 0.34,
      ),
      decoration: const BoxDecoration(
        color: Colors.black87,
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      child: SafeArea(top: false, child: _content(ref)),
    );
  }

  Widget _content(WidgetRef ref) {
    final position = ref.watch(arPositionProvider);
    if (position.hasError) {
      final error = position.error;
      final problem = error is ArLocationException ? error.problem : null;
      return _Message(
        switch (problem) {
          ArLocationProblem.disabled =>
            'Activá la ubicación del teléfono para saber qué tenés cerca.',
          ArLocationProblem.denied ||
          ArLocationProblem.deniedForever =>
            'Permití el acceso a tu ubicación para saber qué tenés cerca.',
          null => 'No se pudo obtener tu ubicación.',
        },
        onRetry: () => ref.invalidate(arPositionProvider),
        onSettings: switch (problem) {
          ArLocationProblem.disabled => Geolocator.openLocationSettings,
          ArLocationProblem.deniedForever => Geolocator.openAppSettings,
          _ => null,
        },
      );
    }
    if (!position.hasValue) return const _Message('Buscando tu ubicación…');

    final points = ref.watch(arPointsProvider);
    if (points.hasError) {
      return _Message(
        'No se pudieron cargar los lugares. Revisá tu conexión.',
        onRetry: () => ref.invalidate(arPointsProvider),
      );
    }
    final loaded = points.valueOrNull;
    if (loaded == null) return const _Message('Buscando lugares…');
    if (loaded.isEmpty) {
      return const _Message(
        'Todavía no hay lugares con historia a menos de '
        '${ArPlacesService.radius ~/ 1000} km de vos.',
      );
    }

    final targets = ref.watch(_targetsProvider);
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        const Padding(
          padding: EdgeInsets.fromLTRB(16, 12, 16, 4),
          child: _CompassHint(),
        ),
        Flexible(
          child: ListView.builder(
            shrinkWrap: true,
            padding: EdgeInsets.zero,
            itemCount: targets.length,
            itemBuilder: (context, i) => _TargetTile(target: targets[i]),
          ),
        ),
      ],
    );
  }
}

class _CompassHint extends ConsumerWidget {
  const _CompassHint();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final hint = ref.watch(arOrientationProvider.select((o) {
      if (o.hasError) {
        return 'Tu teléfono no tiene brújula. Estos son los lugares más cercanos:';
      }
      // Más de 20° de error: la etiqueta saldría lejos del lugar.
      if ((o.valueOrNull?.accuracy ?? 0) > 0.35) {
        return 'Brújula imprecisa: mové el teléfono dibujando un 8 en el aire.';
      }
      return 'Apuntá la cámara a tu alrededor. Cuidado al caminar.';
    }));
    return Text(
      hint,
      textAlign: TextAlign.center,
      style: const TextStyle(color: Colors.white70, fontSize: 12),
    );
  }
}

class _TargetTile extends StatelessWidget {
  final _Target target;

  const _TargetTile({required this.target});

  @override
  Widget build(BuildContext context) {
    return Material(
      type: MaterialType.transparency,
      child: ListTile(
        dense: true,
        onTap: () => _showDetail(context, target),
        leading: target.isHere
            ? const Icon(Icons.my_location_rounded, color: AppColors.brandGold)
            : _DirectionArrow(azimuth: target.azimuth),
        title: Text(
          target.point.title,
          style: const TextStyle(
              color: Colors.white, fontWeight: FontWeight.w600),
        ),
        trailing: Text(
          target.isHere
              ? 'Estás aquí'
              : LocationService.formatDistance(target.distance),
          style: const TextStyle(color: Colors.white70),
        ),
      ),
    );
  }
}

/// Hacia dónde girar para tener el lugar al frente.
class _DirectionArrow extends ConsumerWidget {
  final double azimuth;

  const _DirectionArrow({required this.azimuth});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final heading = ref.watch(arOrientationProvider).valueOrNull?.pose.heading;
    if (heading == null) {
      return const Icon(Icons.place_rounded, color: AppColors.brandGold);
    }
    final turn = normalizeDegrees(azimuth - heading);
    return Transform.rotate(
      angle: turn * math.pi / 180,
      child: Icon(
        Icons.navigation_rounded,
        color: AppColors.brandGold,
        semanticLabel: turn.abs() <= 30
            ? 'Al frente'
            : turn.abs() >= 150
                ? 'Detrás'
                : turn > 0
                    ? 'A la derecha'
                    : 'A la izquierda',
      ),
    );
  }
}

class _Message extends StatelessWidget {
  final String text;
  final VoidCallback? onRetry;
  final VoidCallback? onSettings;

  const _Message(this.text, {this.onRetry, this.onSettings});

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            text,
            textAlign: TextAlign.center,
            style: const TextStyle(color: Colors.white),
          ),
          if (onRetry != null)
            Wrap(
              alignment: WrapAlignment.center,
              children: [
                if (onSettings != null)
                  TextButton(
                    onPressed: onSettings,
                    child: const Text('Abrir ajustes'),
                  ),
                TextButton(onPressed: onRetry, child: const Text('Reintentar')),
              ],
            ),
        ],
      ),
    );
  }
}

void _showDetail(BuildContext context, _Target target) {
  final point = target.point;
  final link = Uri.tryParse(point.source);
  final isLink = link != null && link.isScheme('https');

  showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    showDragHandle: true,
    builder: (sheetContext) {
      final text = Theme.of(sheetContext).textTheme;
      return ConstrainedBox(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.sizeOf(sheetContext).height * 0.8,
        ),
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 24),
          child: SafeArea(
            top: false,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(point.title, style: text.titleLarge),
                const SizedBox(height: 4),
                Text(
                  target.isHere
                      ? 'Estás aquí'
                      : 'A ${LocationService.formatDistance(target.distance)}',
                  style: text.bodySmall,
                ),
                const SizedBox(height: 12),
                Text(point.description, style: text.bodyLarge),
                const SizedBox(height: 12),
                if (isLink)
                  InkWell(
                    onTap: () =>
                        launchUrl(link, mode: LaunchMode.externalApplication),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: 8),
                      child: Text(
                        'Fuente: ${link.host}',
                        style: text.bodySmall?.copyWith(
                          decoration: TextDecoration.underline,
                        ),
                      ),
                    ),
                  )
                else
                  Text('Fuente: ${point.source}', style: text.bodySmall),
                if (point.placeId != null) ...[
                  const SizedBox(height: 12),
                  SizedBox(
                    width: double.infinity,
                    child: FilledButton(
                      onPressed: () {
                        Navigator.pop(sheetContext);
                        context.push('/places/${point.placeId}');
                      },
                      child: const Text('Ver lugar'),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      );
    },
  );
}

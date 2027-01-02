import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:bolivia_experience/features/efemerides/data/efemerides_service.dart';
import 'package:bolivia_experience/features/weather/presentation/providers/weather_provider.dart';

/// Efemérides de hoy en la ciudad que el usuario eligió para el clima.
final efemeridesTodayProvider =
    FutureProvider.autoDispose<EfemeridesToday>((ref) {
  final cityId = ref.watch(selectedWeatherCityProvider);
  return ref.watch(efemeridesServiceProvider).getToday(cityId: cityId);
});

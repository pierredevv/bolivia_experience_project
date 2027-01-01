import 'package:dio/dio.dart';
import 'package:hive_flutter/hive_flutter.dart';
import '../../config/api_constants.dart';

const kCurrencyPreferenceKey = 'currency_preference';
const kExchangeRateCacheKey = 'exchange_rate_usd_bob_cache';
const _defaultExchangeRateUsdBob = 6.96;

class SupportedCurrency {
  final String code;
  final String label;
  final bool comingSoon;

  const SupportedCurrency({
    required this.code,
    required this.label,
    this.comingSoon = false,
  });
}

/// Opciones del selector de moneda en preferencias.
/// Hoy solo USD es funcional: BOB muestra un aviso amigable y no se aplica;
/// EUR y BRL están marcados como "Próximamente".
const supportedCurrencies = [
  SupportedCurrency(code: 'USD', label: 'Dólar estadounidense (USD)'),
  SupportedCurrency(code: 'BOB', label: 'Boliviano (BOB)'),
  SupportedCurrency(code: 'EUR', label: 'Euro (EUR)', comingSoon: true),
  SupportedCurrency(code: 'BRL', label: 'Real brasileño (BRL)', comingSoon: true),
];

/// Monedas realmente aplicables hoy (solo USD). Cualquier otra preferencia
/// cae a USD, por lo que los precios se muestran consistentemente en USD.
const _functionalCurrencies = {'USD'};

String effectiveCurrencyCode() {
  try {
    final box = Hive.box('settings');
    final saved = box.get(kCurrencyPreferenceKey, defaultValue: 'USD');
    final code = saved?.toString() ?? 'USD';
    return _functionalCurrencies.contains(code) ? code : 'USD';
  } catch (_) {
    // Hive no inicializado (tests, arranque): el default efectivo es USD.
    return 'USD';
  }
}

String currencySymbol(String code) {
  switch (code) {
    case 'USD':
      return 'US\$';
    case 'BOB':
      return 'Bs';
    case 'EUR':
      return '€';
    case 'BRL':
      return 'R\$';
    default:
      return code;
  }
}

/// Tasa BOB→USD cacheada (ver [refreshExchangeRateCache]). Default razonable
/// si todavía no se cacheó ninguna (primer arranque sin red) o si el valor
/// guardado es inválido.
double _cachedExchangeRateUsdBob() {
  try {
    final box = Hive.box('settings');
    final value = box.get(
      kExchangeRateCacheKey,
      defaultValue: _defaultExchangeRateUsdBob,
    );
    final rate = value is num ? value.toDouble() : _defaultExchangeRateUsdBob;
    return rate > 0 ? rate : _defaultExchangeRateUsdBob;
  } catch (_) {
    return _defaultExchangeRateUsdBob;
  }
}

/// Todas las vistas de catálogo (hoteles, restaurantes, tours, imprescindibles,
/// armado de viaje) reciben el precio del backend en BOB — ese es el valor
/// que guarda `Product.price`. Esta función lo convierte a la moneda efectiva
/// que se muestra hoy en pantalla (siempre USD mientras BOB/EUR/BRL no estén
/// habilitadas). Si la moneda efectiva fuera BOB en el futuro, no hace falta
/// convertir porque ya es la moneda nativa del dato.
double _convertFromBob(num amountBob, String targetCode) {
  if (targetCode == 'USD') {
    return amountBob / _cachedExchangeRateUsdBob();
  }
  return amountBob.toDouble();
}

/// Formatea un monto (en BOB, como lo manda el backend) con la moneda
/// efectiva del usuario, convirtiendo cuando corresponde.
String formatPrice(num amount) {
  final code = effectiveCurrencyCode();
  final converted = _convertFromBob(amount, code);
  return '${currencySymbol(code)} ${converted.toStringAsFixed(0)}';
}

/// Formatea un rango de precios, ej. "US$ 22 - 57".
String formatPriceRange(num min, num max) {
  final code = effectiveCurrencyCode();
  final symbol = currencySymbol(code);
  final convertedMin = _convertFromBob(min, code);
  final convertedMax = _convertFromBob(max, code);
  return '$symbol ${convertedMin.toStringAsFixed(0)} - ${convertedMax.toStringAsFixed(0)}';
}

/// Formatea un precio con una unidad, ej. "US$ 22 por persona".
String formatPricePerUnit(num amount, String unit) {
  return '${formatPrice(amount)} $unit';
}

/// Se llama una vez al arrancar la app (ver main.dart), antes de mostrar
/// cualquier pantalla, para refrescar la tasa BOB→USD real desde
/// `GET /config/public`. Best-effort: sin conexión o backend caído, se sigue
/// usando el último valor cacheado (o el default) y la app arranca igual.
Future<void> refreshExchangeRateCache(Dio dio) async {
  try {
    final response = await dio.get(ApiConstants.publicConfig);
    final body = response.data;
    final data = body is Map ? body['data'] : null;
    final rate = data is Map ? data['exchangeRateUsdBob'] : null;
    if (rate is num && rate > 0) {
      final box = Hive.box('settings');
      await box.put(kExchangeRateCacheKey, rate.toDouble());
    }
  } catch (_) {
    // Sin red/backend al arrancar: queda el valor cacheado de antes (o el
    // default), nunca rompe el arranque de la app.
  }
}

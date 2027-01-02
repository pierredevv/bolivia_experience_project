import 'package:flutter_test/flutter_test.dart';
import 'package:bolivia_experience/core/currency/currency.dart';

void main() {
  group('currency.dart — conversión BOB -> USD en el catálogo', () {
    // Sin Hive inicializado (como en este entorno de test), effectiveCurrencyCode()
    // y la tasa cacheada caen a sus defaults: USD y 6.96 BOB/USD respectivamente —
    // el mismo camino que toma la app en su primer arranque sin red.

    test('formatPrice convierte el monto BOB a USD real, no solo cambia el símbolo', () {
      // Antes del fix: formatPrice(150) devolvía "US$ 150" (el número crudo
      // en BOB con el símbolo de USD pegado). Ahora debe convertir con la
      // tasa por defecto (6.96): 150 / 6.96 ≈ 21.55 -> "US$ 22".
      expect(formatPrice(150), 'US\$ 22');
    });

    test('formatPriceRange convierte ambos extremos del rango', () {
      // 320 / 6.96 ≈ 45.98 -> 46 ; 400 / 6.96 ≈ 57.47 -> 57
      expect(formatPriceRange(320, 400), 'US\$ 46 - 57');
    });

    test('formatPricePerUnit reutiliza la conversión de formatPrice', () {
      expect(formatPricePerUnit(60, 'por persona'), 'US\$ 9 por persona');
    });
  });
}

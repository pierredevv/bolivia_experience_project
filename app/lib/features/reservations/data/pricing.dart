import '../../../core/currency/currency.dart';

/// Mapea el nivel de precio de un lugar (1..4) a un monto base por persona
/// en BOB para la reserva con pago QR demo.
double estimatePricePerPerson(int? priceLevel) {
  switch (priceLevel) {
    case 1:
      return 50;
    case 2:
      return 90;
    case 3:
      return 150;
    case 4:
      return 220;
    default:
      return 80;
  }
}

/// Formatea un monto con decimales. Con [currency] el monto ya está en esa
/// moneda (ej. la de un pago) y se muestra tal cual; sin ella es un precio del
/// catálogo, en BOB, y se convierte a la moneda efectiva del usuario.
String formatCurrency(double amount, {String? currency}) {
  final code = currency ?? effectiveCurrencyCode();
  if (currency == null) {
    amount = (convertFromBob(amount, code) * 100).roundToDouble() / 100;
  }
  final symbol = currencySymbol(code);
  return '$symbol ${amount.toStringAsFixed(amount == amount.roundToDouble() ? 0 : 2)}';
}

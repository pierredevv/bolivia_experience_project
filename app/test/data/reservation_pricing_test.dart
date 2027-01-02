import 'package:flutter_test/flutter_test.dart';
import 'package:bolivia_experience/features/places/data/places_service.dart';
import 'package:bolivia_experience/features/reservations/data/pricing.dart';
import 'package:bolivia_experience/features/reservations/data/reservations_service.dart';

void main() {
  group('Product.unitPrice', () {
    test('usa el precio por adulto cuando el precio base es 0', () {
      final product = Product.fromJson({'price': 0, 'pricePerAdult': 35});
      expect(product.unitPrice(2), 35);
    });

    test('usa el precio base si no hay precio por adulto', () {
      expect(Product.fromJson({'price': 80}).unitPrice(2), 80);
    });

    test('el tramo del grupo tiene prioridad y fuera de tramo no aplica', () {
      final product = Product.fromJson({
        'price': 0,
        'pricePerAdult': 100,
        'tramosPrecioJson':
            '[{"min":1,"max":3,"precio":90},{"min":4,"max":10,"precio":60}]',
      });
      expect(product.unitPrice(2), 90);
      expect(product.unitPrice(5), 60);
      expect(product.unitPrice(20), 100);
    });

    test('ignora tramos mal formados', () {
      final product = Product.fromJson({'price': 50, 'tramosPrecioJson': '{'});
      expect(product.unitPrice(1), 50);
    });
  });

  group('formatCurrency', () {
    test('convierte los precios del catálogo de BOB a USD', () {
      // 69.6 / 6.96 (tasa por defecto) = 10
      expect(formatCurrency(69.6), contains('10'));
      expect(formatCurrency(69.6), isNot(contains('69')));
    });

    test('no convierte un monto que ya viene en su moneda', () {
      expect(formatCurrency(69.6, currency: 'USD'), contains('69'));
    });
  });

  group('Reservation.needsPayment', () {
    bool needsPayment(String modalidad, String status, String payment) =>
        Reservation.fromJson({
          'modalidad': modalidad,
          'status': status,
          'payments': [
            {'status': payment},
          ],
        }).needsPayment;

    test('la instantánea se paga mientras está pendiente', () {
      expect(needsPayment('instantanea', 'pending', 'pending'), true);
      expect(needsPayment('instantanea', 'confirmed', 'held'), false);
    });

    test('la solicitud se paga recién cuando el socio confirma', () {
      expect(needsPayment('solicitud', 'pending', 'pending'), false);
      expect(needsPayment('solicitud', 'confirmed', 'pending'), true);
      expect(needsPayment('solicitud', 'confirmed', 'held'), false);
    });
  });
}

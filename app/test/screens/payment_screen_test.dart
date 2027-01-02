import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:bolivia_experience/features/reservations/data/reservations_service.dart';
import 'package:bolivia_experience/features/reservations/presentation/providers/reservations_provider.dart';
import 'package:bolivia_experience/features/reservations/presentation/screens/payment_screen.dart';

class _FakeService implements ReservationsService {
  String status;
  _FakeService(this.status);

  @override
  Future<Map<String, dynamic>> getPaymentStatus(String paymentId) async =>
      {'status': status};

  @override
  dynamic noSuchMethod(Invocation invocation) => throw UnimplementedError();
}

void main() {
  Future<void> open(WidgetTester tester, String status, {Duration? left}) async {
    await tester.pumpWidget(ProviderScope(
      overrides: [
        reservationsServiceProvider.overrideWithValue(_FakeService(status)),
      ],
      child: MaterialApp(
        home: PaymentScreen(
          reservationId: 'r1',
          placeName: 'Lugar',
          amount: 10,
          partySize: 2,
          date: '2027-02-01',
          time: '10:00',
          paymentId: 'p1',
          expiresAt: left == null ? null : DateTime.now().add(left),
        ),
      ),
    ));
    await tester.pump(const Duration(seconds: 6));
    await tester.pump();
  }

  testWidgets('un pago devuelto por llegar tarde no se ve como pagado',
      (tester) async {
    await open(tester, 'refunded');
    expect(find.textContaining('Te devolvimos el monto completo'), findsOneWidget);
    expect(find.text('Ver mis reservas'), findsOneWidget);
  });

  testWidgets('una reserva vencida deja de ofrecer el pago', (tester) async {
    await open(tester, 'cancelled');
    expect(find.textContaining('ya no está activa'), findsOneWidget);
  });

  testWidgets('el plazo de una solicitud se muestra en horas', (tester) async {
    await open(tester, 'pending', left: const Duration(hours: 23, minutes: 30));
    expect(find.textContaining('Tiempo para pagar: 23 h'), findsOneWidget);
    await tester.pumpWidget(const SizedBox());
  });
}

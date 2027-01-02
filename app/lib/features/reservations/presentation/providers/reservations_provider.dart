import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/dio_provider.dart';
import '../../data/reservations_service.dart';

final reservationsServiceProvider = Provider<ReservationsService>((ref) {
  final dio = ref.read(dioProvider);
  return ReservationsService(dio);
});

enum ReservationsStatus { initial, loading, loaded, error }

class ReservationsState {
  final ReservationsStatus status;
  final List<Reservation> reservations;
  final List<PaymentRecord> payments;
  final String? errorMessage;

  const ReservationsState({
    this.status = ReservationsStatus.initial,
    this.reservations = const [],
    this.payments = const [],
    this.errorMessage,
  });

  ReservationsState copyWith({
    ReservationsStatus? status,
    List<Reservation>? reservations,
    List<PaymentRecord>? payments,
    String? errorMessage,
  }) {
    return ReservationsState(
      status: status ?? this.status,
      reservations: reservations ?? this.reservations,
      payments: payments ?? this.payments,
      errorMessage: errorMessage ?? this.errorMessage,
    );
  }
}

final reservationsProvider = StateNotifierProvider<ReservationsNotifier, ReservationsState>((ref) {
  return ReservationsNotifier(ref.read(reservationsServiceProvider));
});

class ReservationsNotifier extends StateNotifier<ReservationsState> {
  final ReservationsService _service;

  ReservationsNotifier(this._service) : super(const ReservationsState());

  Future<void> loadAll() async {
    if (!mounted) return;
    state = state.copyWith(status: ReservationsStatus.loading, errorMessage: null);
    try {
      final reservations = await _service.getMyReservations();
      final payments = await _service.getPaymentHistory();
      if (!mounted) return;
      state = state.copyWith(
        status: ReservationsStatus.loaded,
        reservations: reservations,
        payments: payments,
      );
    } catch (e) {
      if (!mounted) return;
      state = state.copyWith(
        status: ReservationsStatus.error,
        errorMessage: 'Error al cargar tus reservas',
      );
    }
  }

  /// Devuelve null si se canceló, o el motivo para mostrar (ej. el reembolso
  /// falló y la reserva sigue activa).
  Future<String?> cancel(String id) async {
    try {
      await _service.cancelReservation(id);
    } on DioException catch (e) {
      final body = e.response?.data;
      final error = body is Map ? body['error'] : null;
      final message = error is Map ? error['message'] : null;
      return message is String ? message : 'No se pudo cancelar la reserva.';
    }
    await loadAll();
    return null;
  }
}

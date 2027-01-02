import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:bolivia_experience/config/api_constants.dart';
import 'package:bolivia_experience/core/network/dio_provider.dart';

class Efemeride {
  final String title;
  final String description;
  final int? year;

  const Efemeride({required this.title, required this.description, this.year});

  factory Efemeride.fromJson(Map<String, dynamic> json) {
    return Efemeride(
      title: json['title'] as String,
      description: json['description'] as String,
      year: json['year'] as int?,
    );
  }
}

class EfemeridesToday {
  /// Fecha de Bolivia que decidió la API, no la del teléfono.
  final DateTime date;
  final List<Efemeride> items;

  const EfemeridesToday({required this.date, required this.items});

  factory EfemeridesToday.fromJson(Map<String, dynamic> json) {
    return EfemeridesToday(
      date: DateTime.parse(json['date'] as String),
      items: (json['items'] as List)
          .map((e) => Efemeride.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }
}

class EfemeridesService {
  final Dio _dio;

  EfemeridesService(this._dio);

  Future<EfemeridesToday> getToday({String cityId = ''}) async {
    final response = await _dio.get(
      ApiConstants.efemeridesToday,
      queryParameters: {if (cityId.isNotEmpty) 'city': cityId},
    );
    return EfemeridesToday.fromJson(
      response.data['data'] as Map<String, dynamic>,
    );
  }
}

final efemeridesServiceProvider = Provider<EfemeridesService>((ref) {
  return EfemeridesService(ref.read(dioProvider));
});

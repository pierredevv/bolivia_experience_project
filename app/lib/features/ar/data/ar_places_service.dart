import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:bolivia_experience/config/api_constants.dart';
import 'package:bolivia_experience/core/network/dio_provider.dart';

class ArPoint {
  final String id;
  final String title;
  final String description;
  final String source;
  final double latitude;
  final double longitude;
  final String? placeId;

  const ArPoint({
    required this.id,
    required this.title,
    required this.description,
    required this.source,
    required this.latitude,
    required this.longitude,
    this.placeId,
  });

  factory ArPoint.fromJson(Map<String, dynamic> json) {
    return ArPoint(
      id: json['id'] as String,
      title: json['title'] as String,
      description: json['description'] as String,
      source: json['source'] as String,
      latitude: (json['latitude'] as num).toDouble(),
      longitude: (json['longitude'] as num).toDouble(),
      placeId: json['placeId'] as String?,
    );
  }
}

class ArPlacesService {
  /// Radio de búsqueda en metros.
  static const radius = 3000;

  final Dio _dio;

  ArPlacesService(this._dio);

  Future<List<ArPoint>> getNearby(double latitude, double longitude) async {
    final response = await _dio.get(
      ApiConstants.arPlacesNearby,
      queryParameters: {
        'latitude': latitude,
        'longitude': longitude,
        'radius': radius,
      },
    );
    return (response.data['data'] as List)
        .map((e) => ArPoint.fromJson(e as Map<String, dynamic>))
        .toList();
  }
}

final arPlacesServiceProvider = Provider<ArPlacesService>((ref) {
  return ArPlacesService(ref.read(dioProvider));
});

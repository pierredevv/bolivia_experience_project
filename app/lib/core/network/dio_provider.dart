import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../config/api_constants.dart';
import '../../config/router.dart';
import 'auth_interceptor.dart';

final dioProvider = Provider<Dio>((ref) {
  final dio = Dio(
    BaseOptions(
      baseUrl: ApiConstants.baseUrl,
      connectTimeout: const Duration(seconds: 15),
      receiveTimeout: const Duration(seconds: 15),
      sendTimeout: const Duration(seconds: 15),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    ),
  );

  dio.interceptors.add(
    AuthInterceptor(dio: dio, onSessionExpired: _goToLogin),
  );

  return dio;
});

void _goToLogin() {
  final context = rootNavigatorKey.currentContext;
  if (context == null) return;
  WidgetsBinding.instance.addPostFrameCallback((_) {
    GoRouter.of(context).go('/login');
  });
}

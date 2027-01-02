import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_sign_in/google_sign_in.dart';
import '../../data/auth_service.dart';
import '../../../../core/network/dio_provider.dart';
import '../../../../core/auth/session_refresher.dart';
import '../../../../core/auth/token_manager.dart';
import '../../../../config/api_constants.dart';
import '../../../onboarding/data/onboarding_preferences.dart';
import '../../../profile/data/profile_service.dart';
export '../../data/auth_service.dart' show AuthException;

enum AuthStatus { initial, loading, authenticated, unauthenticated, error }

class AuthState {
  final AuthStatus status;
  final String? token;
  final String? errorMessage;

  const AuthState({
    this.status = AuthStatus.initial,
    this.token,
    this.errorMessage,
  });

  AuthState copyWith({
    AuthStatus? status,
    String? token,
    String? errorMessage,
  }) {
    return AuthState(
      status: status ?? this.status,
      token: token ?? this.token,
      errorMessage: errorMessage,
    );
  }
}

final authServiceProvider = Provider<AuthService>((ref) {
  return AuthService(dio: ref.watch(dioProvider));
});

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(ref.read(authServiceProvider));
});

class AuthNotifier extends StateNotifier<AuthState> {
  final AuthService _authService;

  AuthNotifier(this._authService) : super(const AuthState()) {
    _checkInitialAuth();
  }

  Future<void> _checkInitialAuth() async {
    if (!TokenManager.hasToken) {
      state = const AuthState(status: AuthStatus.unauthenticated);
      return;
    }

    if (await _isSessionRejected()) {
      await TokenManager.clear();
      state = const AuthState(status: AuthStatus.unauthenticated);
      return;
    }
    // Sin red la sesión se conserva: se validará en la próxima petición.
    state = AuthState(
      status: AuthStatus.authenticated,
      token: TokenManager.token,
    );
  }

  Future<bool> _isSessionRejected() async {
    final dio = Dio(
      BaseOptions(
        baseUrl: ApiConstants.baseUrl,
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 10),
      ),
    );
    try {
      await dio.get(
        ApiConstants.userProfile,
        options: Options(
          headers: {'Authorization': 'Bearer ${TokenManager.token}'},
        ),
      );
      return false;
    } on DioException catch (e) {
      if (e.response?.statusCode != 401) return false;
      final result = await SessionRefresher.instance.refresh();
      return result == RefreshResult.rejected;
    } catch (_) {
      return false;
    }
  }

  Future<void> _saveSession(Map<dynamic, dynamic> data, String token) {
    final user = data['user'];
    return TokenManager.save(
      token,
      refreshToken: data['refreshToken']?.toString(),
      userId: user is Map ? user['id']?.toString() : null,
    );
  }

  Future<void> login(String email, String password) async {
    state = state.copyWith(status: AuthStatus.loading, errorMessage: null);
    try {
      final response = await _authService.login(
        email: email,
        password: password,
      );

      final data = response['data'] ?? response;
      final token = data['accessToken'] ?? data['token'];

      if (token != null) {
        await _saveSession(data, token);
        state = AuthState(status: AuthStatus.authenticated, token: token);
        _syncOnboardingPreferences();
      } else {
        state = state.copyWith(
          status: AuthStatus.error,
          errorMessage: 'No se recibió token del servidor',
        );
      }
    } on AuthException catch (e) {
      state = state.copyWith(
        status: AuthStatus.error,
        errorMessage: e.message,
      );
    } catch (e) {
      state = state.copyWith(
        status: AuthStatus.error,
        errorMessage: 'Error de conexión. Intentá de nuevo.',
      );
    }
  }

  Future<void> register(String name, String email, String password) async {
    state = state.copyWith(status: AuthStatus.loading, errorMessage: null);
    try {
      await _authService.register(
        name: name,
        email: email,
        password: password,
      );
      state = const AuthState(status: AuthStatus.unauthenticated);
    } on AuthException catch (e) {
      state = state.copyWith(
        status: AuthStatus.error,
        errorMessage: e.message,
      );
    } catch (e) {
      state = state.copyWith(
        status: AuthStatus.error,
        errorMessage: 'Error de conexión. Intentá de nuevo.',
      );
    }
  }

  Future<void> loginWithGoogle() async {
    state = state.copyWith(status: AuthStatus.loading, errorMessage: null);
    try {
      final GoogleSignIn googleSignIn = GoogleSignIn(
        scopes: ['email', 'profile'],
      );
      final googleUser = await googleSignIn.signIn();
      if (googleUser == null) {
        state = state.copyWith(status: AuthStatus.unauthenticated);
        return;
      }
      final googleAuth = await googleUser.authentication;
      final idToken = googleAuth.idToken;
      if (idToken == null) {
        state = state.copyWith(
          status: AuthStatus.error,
          errorMessage: 'No se pudo obtener token de Google',
        );
        return;
      }
      final response = await _authService.loginWithGoogle(idToken);
      final data = response['data'] ?? response;
      final token = data['accessToken'] ?? data['token'];
      if (token != null) {
        await _saveSession(data, token);
        state = AuthState(status: AuthStatus.authenticated, token: token);
        _syncOnboardingPreferences();
      } else {
        state = state.copyWith(
          status: AuthStatus.error,
          errorMessage: 'No se recibió token del servidor',
        );
      }
    } catch (e) {
      state = state.copyWith(
        status: AuthStatus.error,
        errorMessage: 'Error al iniciar sesión con Google',
      );
    }
  }

  Future<void> logout() async {
    await TokenManager.clear();
    state = const AuthState(status: AuthStatus.unauthenticated);
  }

  /// Sent onboarding preferences to the backend after authentication and clear
  /// the local copy. Best-effort: failures never block the login flow.
  Future<void> _syncOnboardingPreferences() async {
    final prefs = await OnboardingPreferencesStore.load();
    if (prefs.isEmpty) return;

    try {
      final dio = Dio(
        BaseOptions(
          baseUrl: ApiConstants.baseUrl,
          connectTimeout: const Duration(seconds: 10),
          receiveTimeout: const Duration(seconds: 10),
          headers: {'Authorization': 'Bearer ${TokenManager.token}'},
        ),
      );
      final service = ProfileService(dio);
      await service.updateProfile(
        budgetType: prefs.budgetType,
        tourismType: prefs.tourismType,
        interests: prefs.interests,
      );
      await OnboardingPreferencesStore.clear();
    } catch (_) {
      // Ignore network/server errors — preferences stay local for next login.
    }
  }
}

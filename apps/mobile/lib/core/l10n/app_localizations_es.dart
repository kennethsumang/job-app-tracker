// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Spanish Castilian (`es`).
class AppLocalizationsEs extends AppLocalizations {
  AppLocalizationsEs([String locale = 'es']) : super(locale);

  @override
  String get appName => 'Job App Tracker';

  @override
  String get appShortName => 'Job Tracker';

  @override
  String get appDescription =>
      'Gestiona cada candidatura, entrevista y seguimiento en un solo lugar.';

  @override
  String get navDashboard => 'Panel';

  @override
  String get navApplications => 'Candidaturas';

  @override
  String get navCalendar => 'Calendario';

  @override
  String get navSettings => 'Configuración';

  @override
  String get languageLabel => 'Idioma';

  @override
  String get languageEnglish => 'English';

  @override
  String get languageSpanish => 'Español';

  @override
  String get sessionSignOut => 'Cerrar sesión';

  @override
  String get sessionSigningOut => 'Cerrando sesión…';

  @override
  String get statusLoading => 'Cargando…';

  @override
  String get loginSubtitle =>
      'Inicia sesión para gestionar tus solicitudes de empleo';

  @override
  String get loginContinueWithGoogle => 'Continuar con Google';

  @override
  String get loginSubmitting => 'Redirigiendo a Google…';

  @override
  String get loginGoogleHint =>
      'Inicia sesión o crea una cuenta automáticamente con Google.';

  @override
  String get loginAccountDeleted =>
      'Tu cuenta y todos los datos asociados se han eliminado permanentemente.';

  @override
  String get loginErrorUnexpected =>
      'Se produjo un error inesperado. Inténtalo de nuevo.';

  @override
  String get authErrorCancelled =>
      'Se canceló el inicio de sesión con Google. Inténtalo de nuevo.';

  @override
  String get authErrorSessionExpired =>
      'Tu sesión de inicio ha caducado. Inténtalo de nuevo.';

  @override
  String get authErrorAccountLink =>
      'No se pudo vincular tu cuenta de Google. Inténtalo de nuevo.';

  @override
  String get authErrorUserInfo =>
      'No se pudo obtener tu perfil de Google. Inténtalo de nuevo.';

  @override
  String get authErrorSessionInvalid =>
      'Tu sesión ha caducado. Inicia sesión de nuevo.';

  @override
  String get authErrorValidation =>
      'Revisa los datos ingresados e inténtalo de nuevo.';

  @override
  String get authErrorRateLimit => 'Demasiados intentos. Inténtalo más tarde.';

  @override
  String get authErrorNetwork =>
      'No se pudo conectar con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.';

  @override
  String get offlineBannerMessage =>
      'Sin conexión. Revisa tu conexión a internet.';

  @override
  String get onlineBannerRestored => 'Conexión restablecida';

  @override
  String get retryAction => 'Reintentar';

  @override
  String get comingSoonPlaceholder => 'Próximamente';

  @override
  String signedInAs(String email) {
    return 'Sesión iniciada como $email';
  }
}

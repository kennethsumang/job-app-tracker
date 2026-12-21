// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appName => 'Job App Tracker';

  @override
  String get appShortName => 'Job Tracker';

  @override
  String get appDescription =>
      'Track every application, interview, and follow-up in one place.';

  @override
  String get navDashboard => 'Dashboard';

  @override
  String get navApplications => 'Applications';

  @override
  String get navCalendar => 'Calendar';

  @override
  String get navSettings => 'Settings';

  @override
  String get languageLabel => 'Language';

  @override
  String get languageEnglish => 'English';

  @override
  String get languageSpanish => 'Español';

  @override
  String get sessionSignOut => 'Sign Out';

  @override
  String get sessionSigningOut => 'Signing out…';

  @override
  String get statusLoading => 'Loading…';

  @override
  String get loginSubtitle => 'Sign in to manage your job applications';

  @override
  String get loginContinueWithGoogle => 'Continue with Google';

  @override
  String get loginSubmitting => 'Redirecting to Google…';

  @override
  String get loginGoogleHint =>
      'Sign in or create an account automatically with Google.';

  @override
  String get loginAccountDeleted =>
      'Your account and all associated data have been permanently deleted.';

  @override
  String get loginErrorUnexpected =>
      'An unexpected error occurred. Please try again.';

  @override
  String get authErrorCancelled =>
      'Google sign-in was cancelled. Please try again.';

  @override
  String get authErrorSessionExpired =>
      'Your sign-in session expired. Please try again.';

  @override
  String get authErrorAccountLink =>
      'Unable to link your Google account. Please try again.';

  @override
  String get authErrorUserInfo =>
      'Could not retrieve your Google profile. Please try again.';

  @override
  String get authErrorSessionInvalid =>
      'Your session has expired. Please sign in again.';

  @override
  String get authErrorValidation => 'Please check your input and try again.';

  @override
  String get authErrorRateLimit => 'Too many attempts. Please try again later.';

  @override
  String get authErrorNetwork =>
      'Unable to reach the server. Please check your internet connection and try again.';

  @override
  String get offlineBannerMessage =>
      'You\'re offline. Check your internet connection.';

  @override
  String get onlineBannerRestored => 'Back online';

  @override
  String get retryAction => 'Retry';

  @override
  String get comingSoonPlaceholder => 'Coming soon';

  @override
  String signedInAs(String email) {
    return 'Signed in as $email';
  }
}

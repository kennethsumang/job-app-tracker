import 'dart:ui';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Provides the initialized [SharedPreferences] instance.
///
/// Overridden in `main.dart` before `runApp` so consumers can read preferences
/// synchronously without async flicker.
final sharedPreferencesProvider = Provider<SharedPreferences>(
  (ref) => throw UnimplementedError(
    'sharedPreferencesProvider must be overridden in ProviderScope.',
  ),
);

/// Supported app locales.
const supportedAppLocales = [
  Locale('en'),
  Locale('es'),
  Locale('fil'),
  Locale('ja'),
  Locale('ko'),
];

const _supportedLocaleCodes = {'en', 'es', 'fil', 'ja', 'ko'};

class LocaleNotifier extends Notifier<Locale?> {
  static const _localeKey = 'app_locale_code';

  @override
  Locale? build() {
    final prefs = ref.watch(sharedPreferencesProvider);
    final code = prefs.getString(_localeKey);
    if (code != null && _supportedLocaleCodes.contains(code)) {
      return Locale(code);
    }
    return null; // Follows OS locale by default.
  }

  Future<void> setLocale(Locale locale) async {
    final code = locale.languageCode;
    if (!_supportedLocaleCodes.contains(code)) return;
    final prefs = ref.read(sharedPreferencesProvider);
    await prefs.setString(_localeKey, code);
    state = Locale(code);
  }
}

final localeProvider = NotifierProvider<LocaleNotifier, Locale?>(
  LocaleNotifier.new,
);

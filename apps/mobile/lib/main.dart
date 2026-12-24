import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:shared_preferences/shared_preferences.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  DateFormatter.initialize();
  final prefs = await SharedPreferences.getInstance();
  final deviceTimezone = await TimezoneUtils.resolveDeviceTimezone();

  runApp(
    ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        initialDeviceTimezoneProvider.overrideWithValue(deviceTimezone),
      ],
      child: const JobAppTrackerApp(),
    ),
  );
}

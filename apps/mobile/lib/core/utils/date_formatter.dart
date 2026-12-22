import 'package:intl/intl.dart';
import 'package:timeago/timeago.dart' as timeago;
import 'package:timezone/data/latest_10y.dart' as tz_data;
import 'package:timezone/timezone.dart' as tz;

/// Central date & timezone formatting helper.
///
/// Convention: always store/send UTC ISO-8601 strings on the wire and convert
/// to local time or an explicit IANA timezone only at presentation boundaries.
abstract final class DateFormatter {
  static bool _initialized = false;

  /// Initializes the bundled IANA timezone database and localized `timeago` copy.
  static void initialize() {
    if (_initialized) return;
    tz_data.initializeTimeZones();
    timeago.setLocaleMessages('es', timeago.EsMessages());
    timeago.setLocaleMessages('ja', timeago.JaMessages());
    timeago.setLocaleMessages('ko', timeago.KoMessages());
    _initialized = true;
  }

  /// Formats a UTC [DateTime] in the device's local timezone (e.g. `Dec 21, 2026`).
  static String formatMediumDate(DateTime utcDate, {String? locale}) {
    return DateFormat.yMMMd(locale).format(utcDate.toLocal());
  }

  /// Formats a UTC [DateTime] into an explicit IANA timezone (e.g. `Asia/Manila`).
  static String formatInTimezone(
    DateTime utcDate,
    String ianaTimezone, {
    String? locale,
  }) {
    initialize();
    final location = tz.getLocation(ianaTimezone);
    final zoned = tz.TZDateTime.from(utcDate.toUtc(), location);
    return DateFormat.yMMMd(locale).add_jm().format(zoned);
  }

  /// Formats a relative timestamp (e.g. `2 hours ago` / `hace 2 horas`).
  static String formatRelative(DateTime utcDate, {String locale = 'en'}) {
    initialize();
    return timeago.format(utcDate.toLocal(), locale: locale);
  }
}

import 'package:intl/intl.dart';
import 'package:timeago/timeago.dart' as timeago;
import 'package:timezone/data/latest_10y.dart' as tz_data;
import 'package:timezone/timezone.dart' as tz;

/// Central date & timezone formatting helper.
///
/// Convention: always store/send UTC ISO-8601 strings on the wire and convert
/// to local time or an explicit IANA timezone only at presentation/input
/// boundaries.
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

  /// Resolves an IANA [tz.Location] or returns `null` without throwing.
  static tz.Location? tryGetLocation(String ianaTimezone) {
    initialize();
    final trimmed = ianaTimezone.trim();
    if (trimmed.isEmpty) return null;
    if (trimmed == 'UTC' || trimmed == 'Etc/UTC' || trimmed == 'Etc/GMT') {
      return tz.UTC;
    }
    return tz.timeZoneDatabase.locations[trimmed];
  }

  /// Formats a UTC [DateTime] in the device's local timezone (e.g. `Dec 21, 2026`).
  static String formatMediumDate(DateTime utcDate, {String? locale}) {
    return DateFormat.yMMMd(locale).format(utcDate.toLocal());
  }

  /// Formats a UTC [DateTime] as a medium date (e.g. `Dec 21, 2026`) in
  /// [ianaTimezone], falling back to the device local timezone if unrecognized.
  static String formatDateInTimezone(
    DateTime utcDate,
    String ianaTimezone, {
    String? locale,
  }) {
    final location = tryGetLocation(ianaTimezone);
    if (location == null) {
      return formatMediumDate(utcDate, locale: locale);
    }
    final zoned = tz.TZDateTime.from(utcDate.toUtc(), location);
    return DateFormat.yMMMd(locale).format(zoned);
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

  /// Truncates [instant] to UTC minute precision (seconds and sub-seconds zeroed).
  ///
  /// Used when querying `GET /api/interviews/upcoming` so `from` is an explicit
  /// UTC instant (avoiding naive-datetime host timezone ambiguity) and stays
  /// stable within each minute for cache/SWR keying.
  static DateTime truncateToMinuteUtc(DateTime instant) {
    final utc = instant.toUtc();
    return DateTime.utc(utc.year, utc.month, utc.day, utc.hour, utc.minute);
  }

  /// Formats a UTC [DateTime] as a localized short weekday + month + day
  /// (e.g. `Tue, Dec 22`) in [ianaTimezone], falling back to the device local
  /// timezone only if [ianaTimezone] is unrecognized.
  static String formatShortWeekdayDateInTimezone(
    DateTime utcDate,
    String ianaTimezone, {
    String? locale,
  }) {
    final zoned = _toZonedOrLocal(utcDate, ianaTimezone);
    return DateFormat.MMMEd(_resolveDateLocale(locale)).format(zoned);
  }

  /// Formats a UTC [DateTime] as a localized time (e.g. `2:30 PM` or `14:30`)
  /// in [ianaTimezone], falling back to the device local timezone only if
  /// [ianaTimezone] is unrecognized.
  static String formatTimeInTimezone(
    DateTime utcDate,
    String ianaTimezone, {
    String? locale,
  }) {
    final zoned = _toZonedOrLocal(utcDate, ianaTimezone);
    return DateFormat.jm(_resolveDateLocale(locale)).format(zoned);
  }

  static DateTime _toZonedOrLocal(DateTime utcDate, String ianaTimezone) {
    final location = tryGetLocation(ianaTimezone);
    if (location == null) {
      return utcDate.toLocal();
    }
    return tz.TZDateTime.from(utcDate.toUtc(), location);
  }

  static String? _resolveDateLocale(String? locale) {
    if (locale == null || locale.isEmpty) return null;
    if (DateFormat.localeExists(locale)) return locale;
    return 'en';
  }

  /// Safely formats a UTC [DateTime] (date + time) in [ianaTimezone], returning
  /// `null` when [ianaTimezone] is not a valid IANA zone.
  static String? tryFormatDateTimeInTimezone(
    DateTime utcDate,
    String ianaTimezone, {
    String? locale,
  }) {
    final location = tryGetLocation(ianaTimezone);
    if (location == null) return null;
    final zoned = tz.TZDateTime.from(utcDate.toUtc(), location);
    return DateFormat.yMMMd(locale).add_jm().format(zoned);
  }

  /// Converts a UTC [DateTime] into a [tz.TZDateTime] in [ianaTimezone].
  /// Falls back to UTC if [ianaTimezone] is unrecognized.
  static tz.TZDateTime toZonedDateTime(DateTime utcDate, String ianaTimezone) {
    initialize();
    final location = tryGetLocation(ianaTimezone) ?? tz.UTC;
    return tz.TZDateTime.from(utcDate.toUtc(), location);
  }

  /// Interprets a wall-clock date/time in [ianaTimezone] and converts it to a
  /// UTC [DateTime] suitable for sending over the API.
  static DateTime wallClockToUtc({
    required int year,
    required int month,
    required int day,
    required int hour,
    required int minute,
    required String ianaTimezone,
  }) {
    initialize();
    final location = tryGetLocation(ianaTimezone) ?? tz.UTC;
    return tz.TZDateTime(location, year, month, day, hour, minute).toUtc();
  }

  /// Converts a calendar date selected in [ianaTimezone] (for a status change)
  /// into a UTC ISO-8601 timestamp compatible with the backend's
  /// `ORDER BY changedAt DESC` status derivation and `@IsNotFutureDate()` check:
  ///
  /// - When the selected calendar date is **today** in [ianaTimezone], returns
  ///   [nowUtc] so the transition is strictly newer than an application created
  ///   earlier today (whose initial `DRAFT` changelog is stamped at `00:00:00Z`).
  /// - When backdated to a **past** calendar date, uses UTC noon
  ///   (`YYYY-MM-DDT12:00:00.000Z`, clamped to [nowUtc]) so the date remains on
  ///   the chosen calendar day across timezones and sorts after that day's
  ///   `00:00:00Z` creation stamp.
  static String statusDateToUtcIso({
    required int year,
    required int month,
    required int day,
    required String ianaTimezone,
    DateTime? nowUtc,
  }) {
    initialize();
    final now = (nowUtc ?? DateTime.now()).toUtc();
    final today = todayInTimezone(ianaTimezone, nowUtc: now);

    if (year == today.year && month == today.month && day == today.day) {
      return now.toIso8601String();
    }

    final candidate = DateTime.utc(year, month, day, 12);
    final clamped = candidate.isAfter(now) ? now : candidate;
    return clamped.toIso8601String();
  }

  /// Returns today's calendar date `(year, month, day)` in [ianaTimezone].
  static DateTime todayInTimezone(String ianaTimezone, {DateTime? nowUtc}) {
    final zoned = toZonedDateTime(
      (nowUtc ?? DateTime.now()).toUtc(),
      ianaTimezone,
    );
    return DateTime(zoned.year, zoned.month, zoned.day);
  }

  /// Formats a relative timestamp (e.g. `2 hours ago` / `hace 2 horas`).
  static String formatRelative(DateTime utcDate, {String locale = 'en'}) {
    initialize();
    return timeago.format(utcDate.toLocal(), locale: locale);
  }
}

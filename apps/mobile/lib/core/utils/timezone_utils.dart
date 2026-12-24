import 'dart:async';

import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:timezone/timezone.dart' as tz;

/// Common IANA timezones offered when scheduling an interview.
///
/// Mirrors `COMMON_TIMEZONES` in `apps/web/src/features/app/features/interviews/constants.ts`.
const List<String> kCommonTimezones = [
  'UTC',
  'Pacific/Honolulu',
  'America/Anchorage',
  'America/Los_Angeles',
  'America/Vancouver',
  'America/Denver',
  'America/Mexico_City',
  'America/Chicago',
  'America/Toronto',
  'America/New_York',
  'America/Halifax',
  'America/Bogota',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Istanbul',
  'Europe/Moscow',
  'Africa/Cairo',
  'Africa/Lagos',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Dhaka',
  'Asia/Bangkok',
  'Asia/Singapore',
  'Asia/Hong_Kong',
  'Asia/Shanghai',
  'Asia/Manila',
  'Asia/Seoul',
  'Asia/Tokyo',
  'Australia/Melbourne',
  'Australia/Sydney',
  'Pacific/Auckland',
];

/// Resolves and normalizes the device's IANA timezone identifier.
abstract final class TimezoneUtils {
  static const MethodChannel _defaultChannel = MethodChannel(
    'com.jobapptracker.mobile/timezone',
  );

  static const Map<String, String> _legacyAliases = {
    'Etc/UTC': 'UTC',
    'Etc/GMT': 'UTC',
    'GMT': 'UTC',
    'Asia/Calcutta': 'Asia/Kolkata',
    'Asia/Saigon': 'Asia/Ho_Chi_Minh',
    'Europe/Kiev': 'Europe/Kyiv',
    'US/Eastern': 'America/New_York',
    'US/Central': 'America/Chicago',
    'US/Mountain': 'America/Denver',
    'US/Pacific': 'America/Los_Angeles',
    'US/Hawaii': 'Pacific/Honolulu',
    'US/Alaska': 'America/Anchorage',
    'Asia/Katmandu': 'Asia/Kathmandu',
  };

  /// Validates [raw] against the bundled IANA timezone database, normalizing
  /// known legacy OS aliases. Returns `null` if unknown or empty.
  static String? normalizeIanaTimezone(String? raw) {
    DateFormatter.initialize();
    final trimmed = raw?.trim() ?? '';
    if (trimmed.isEmpty) return null;

    final mapped = _legacyAliases[trimmed] ?? trimmed;
    if (mapped == 'UTC') return 'UTC';
    if (tz.timeZoneDatabase.locations.containsKey(mapped)) {
      return mapped;
    }
    if (tz.timeZoneDatabase.locations.containsKey(trimmed)) {
      return trimmed;
    }
    return null;
  }

  /// Queries the native Android/iOS platform channel for the OS IANA timezone,
  /// falling back to pure-Dart offset/DST inference when unavailable.
  static Future<String> resolveDeviceTimezone({MethodChannel? channel}) async {
    DateFormatter.initialize();
    final activeChannel = channel ?? _defaultChannel;
    try {
      final nativeId = await activeChannel
          .invokeMethod<String>('getLocalTimezone')
          .timeout(const Duration(seconds: 2));
      final normalized = normalizeIanaTimezone(nativeId);
      if (normalized != null) {
        return normalized;
      }
    } catch (_) {
      // Fall back to pure-Dart inference in tests or unsupported platforms.
    }
    return inferLocalIanaTimezone();
  }

  /// Infers a valid IANA timezone from Dart's local [DateTime] offsets and
  /// abbreviation when a native platform channel is unavailable.
  static String inferLocalIanaTimezone({DateTime? now}) {
    DateFormatter.initialize();
    final reference = (now ?? DateTime.now()).toLocal();

    final direct = normalizeIanaTimezone(reference.timeZoneName);
    if (direct != null) {
      return direct;
    }

    final currentOffset = reference.timeZoneOffset;
    final janUtc = DateTime.utc(reference.year, 1, 1);
    final julUtc = DateTime.utc(reference.year, 7, 1);
    final janOffset = DateTime(reference.year, 1, 1).timeZoneOffset;
    final julOffset = DateTime(reference.year, 7, 1).timeZoneOffset;
    final abbr = reference.timeZoneName;

    final candidates = <String>[
      ...kCommonTimezones,
      for (final key in tz.timeZoneDatabase.locations.keys)
        if (!kCommonTimezones.contains(key)) key,
    ];

    String? dstMatch;
    String? offsetOnlyMatch;

    for (final zoneName in candidates) {
      final location = tz.timeZoneDatabase.locations[zoneName];
      if (location == null) continue;

      final currentTz = location.timeZone(
        reference.toUtc().millisecondsSinceEpoch,
      );
      if (currentTz.offset != currentOffset) continue;

      offsetOnlyMatch ??= zoneName;

      final janTz = location.timeZone(janUtc.millisecondsSinceEpoch);
      final julTz = location.timeZone(julUtc.millisecondsSinceEpoch);
      if (janTz.offset == janOffset && julTz.offset == julOffset) {
        if (currentTz.abbreviation == abbr) {
          return zoneName;
        }
        dstMatch ??= zoneName;
      }
    }

    return dstMatch ?? offsetOnlyMatch ?? 'UTC';
  }
}

/// Initial device IANA timezone identifier resolved before `runApp`.
///
/// Overridden in `main.dart` with the native OS timezone so the app starts
/// synchronously without async flicker.
final initialDeviceTimezoneProvider = Provider<String>(
  (ref) => TimezoneUtils.inferLocalIanaTimezone(),
);

/// Holds the active device IANA timezone and supports refreshing when the app
/// resumes from background (e.g. after the user travels or changes OS settings).
class DeviceTimezoneNotifier extends Notifier<String> {
  @override
  String build() => ref.watch(initialDeviceTimezoneProvider);

  /// Re-queries the native OS timezone and updates state only if it changed
  /// to a valid IANA identifier.
  Future<void> refresh() async {
    final resolved = await TimezoneUtils.resolveDeviceTimezone();
    if (!ref.mounted) return;
    if (resolved != state) {
      state = resolved;
    }
  }
}

final deviceTimezoneNotifierProvider =
    NotifierProvider<DeviceTimezoneNotifier, String>(
      DeviceTimezoneNotifier.new,
    );

/// Active device IANA timezone identifier (e.g. `Asia/Manila`, `America/New_York`).
///
/// Watches [deviceTimezoneNotifierProvider] so live OS timezone changes
/// propagate automatically on resume, while still allowing direct
/// `deviceTimezoneProvider.overrideWithValue(...)` overrides in tests.
final deviceTimezoneProvider = Provider<String>(
  (ref) => ref.watch(deviceTimezoneNotifierProvider),
);

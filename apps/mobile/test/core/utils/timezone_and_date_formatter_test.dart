import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/timezone_utils.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    DateFormatter.initialize();
    await initializeDateFormatting('en');
  });

  group('TimezoneUtils', () {
    test('normalizes valid IANA names and legacy aliases', () {
      expect(TimezoneUtils.normalizeIanaTimezone('Asia/Manila'), 'Asia/Manila');
      expect(TimezoneUtils.normalizeIanaTimezone('  UTC  '), 'UTC');
      expect(TimezoneUtils.normalizeIanaTimezone('Etc/UTC'), 'UTC');
      expect(TimezoneUtils.normalizeIanaTimezone('Etc/GMT'), 'UTC');
      expect(
        TimezoneUtils.normalizeIanaTimezone('Asia/Calcutta'),
        'Asia/Kolkata',
      );
      expect(
        TimezoneUtils.normalizeIanaTimezone('US/Eastern'),
        'America/New_York',
      );
    });

    test('returns null for empty or invalid timezone names', () {
      expect(TimezoneUtils.normalizeIanaTimezone(null), isNull);
      expect(TimezoneUtils.normalizeIanaTimezone(''), isNull);
      expect(TimezoneUtils.normalizeIanaTimezone('Not/A_Zone'), isNull);
    });

    test(
      'resolves timezone from native method channel when available',
      () async {
        const channel = MethodChannel('com.jobapptracker.mobile/timezone_test');
        TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
            .setMockMethodCallHandler(channel, (call) async {
              if (call.method == 'getLocalTimezone') {
                return 'Asia/Manila';
              }
              return null;
            });
        addTearDown(() {
          TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
              .setMockMethodCallHandler(channel, null);
        });

        final resolved = await TimezoneUtils.resolveDeviceTimezone(
          channel: channel,
        );
        expect(resolved, 'Asia/Manila');
      },
    );

    test(
      'falls back to valid inferred IANA timezone when channel fails',
      () async {
        const channel = MethodChannel(
          'com.jobapptracker.mobile/timezone_missing',
        );
        final resolved = await TimezoneUtils.resolveDeviceTimezone(
          channel: channel,
        );
        expect(TimezoneUtils.normalizeIanaTimezone(resolved), isNotNull);
      },
    );
  });

  group('DateFormatter timezone helpers', () {
    test('formats UTC dates across calendar day boundaries by IANA zone', () {
      // 2026-12-21 18:30 UTC is Dec 22 02:30 in Asia/Manila (UTC+8)
      // and Dec 21 13:30 in America/New_York (UTC-5).
      final utc = DateTime.utc(2026, 12, 21, 18, 30);

      expect(
        DateFormatter.formatDateInTimezone(utc, 'Asia/Manila', locale: 'en'),
        'Dec 22, 2026',
      );
      expect(
        DateFormatter.formatDateInTimezone(
          utc,
          'America/New_York',
          locale: 'en',
        ),
        'Dec 21, 2026',
      );
    });

    test(
      'formats date-time in explicit IANA zone and returns null on invalid',
      () {
        final utc = DateTime.utc(2026, 10, 30, 14, 0);

        final ny = DateFormatter.tryFormatDateTimeInTimezone(
          utc,
          'America/New_York',
          locale: 'en',
        );
        final manila = DateFormatter.tryFormatDateTimeInTimezone(
          utc,
          'Asia/Manila',
          locale: 'en',
        );
        final invalid = DateFormatter.tryFormatDateTimeInTimezone(
          utc,
          'Invalid/Zone',
          locale: 'en',
        );

        expect(ny, contains('Oct 30, 2026'));
        expect(ny, contains('10:00'));
        expect(ny, contains('AM'));
        expect(manila, contains('Oct 30, 2026'));
        expect(manila, contains('10:00'));
        expect(manila, contains('PM'));
        expect(invalid, isNull);
      },
    );

    test('converts wall-clock time to UTC honoring DST transitions', () {
      // America/New_York: EDT (UTC-4) in July, EST (UTC-5) in December.
      final summerUtc = DateFormatter.wallClockToUtc(
        year: 2026,
        month: 7,
        day: 15,
        hour: 10,
        minute: 30,
        ianaTimezone: 'America/New_York',
      );
      final winterUtc = DateFormatter.wallClockToUtc(
        year: 2026,
        month: 12,
        day: 15,
        hour: 10,
        minute: 30,
        ianaTimezone: 'America/New_York',
      );

      expect(summerUtc, DateTime.utc(2026, 7, 15, 14, 30));
      expect(winterUtc, DateTime.utc(2026, 12, 15, 15, 30));

      // Round-trip back into the interview's own timezone preserves wall-clock.
      final roundTrip = DateFormatter.toZonedDateTime(
        summerUtc,
        'America/New_York',
      );
      expect(roundTrip.year, 2026);
      expect(roundTrip.month, 7);
      expect(roundTrip.day, 15);
      expect(roundTrip.hour, 10);
      expect(roundTrip.minute, 30);
    });

    test(
      'statusDateToUtcIso uses nowUtc for today and UTC noon for past dates',
      () {
        // User in Asia/Manila (UTC+8) on 2026-12-22 at 11:30 local (03:30Z).
        final nowUtc = DateTime.utc(2026, 12, 22, 3, 30);
        final todayManilaIso = DateFormatter.statusDateToUtcIso(
          year: 2026,
          month: 12,
          day: 22,
          ianaTimezone: 'Asia/Manila',
          nowUtc: nowUtc,
        );
        final todayManila = DateTime.parse(todayManilaIso);
        // Must be >= 2026-12-22T00:00:00Z (initial DRAFT stamp) and <= nowUtc.
        expect(todayManila, nowUtc);
        expect(todayManila.isBefore(DateTime.utc(2026, 12, 22)), isFalse);
        expect(
          DateFormatter.formatDateInTimezone(
            todayManila,
            'Asia/Manila',
            locale: 'en',
          ),
          'Dec 22, 2026',
        );

        // User in America/New_York (UTC-5) on 2026-12-21 at 21:00 local (Dec 22 02:00Z).
        final nyNowUtc = DateTime.utc(2026, 12, 22, 2, 0);
        final todayNyIso = DateFormatter.statusDateToUtcIso(
          year: 2026,
          month: 12,
          day: 21,
          ianaTimezone: 'America/New_York',
          nowUtc: nyNowUtc,
        );
        final todayNy = DateTime.parse(todayNyIso);
        expect(todayNy, nyNowUtc);
        expect(
          DateFormatter.formatDateInTimezone(
            todayNy,
            'America/New_York',
            locale: 'en',
          ),
          'Dec 21, 2026',
        );

        // Backdated past date uses UTC noon so it stays on that day across
        // timezones and sorts after that day's 00:00:00Z creation stamp.
        final pastIso = DateFormatter.statusDateToUtcIso(
          year: 2026,
          month: 12,
          day: 20,
          ianaTimezone: 'Asia/Manila',
          nowUtc: nowUtc,
        );
        final pastParsed = DateTime.parse(pastIso);
        expect(pastParsed, DateTime.utc(2026, 12, 20, 12, 0));
        expect(
          DateFormatter.formatDateInTimezone(
            pastParsed,
            'Asia/Manila',
            locale: 'en',
          ),
          'Dec 20, 2026',
        );
        expect(
          DateFormatter.formatDateInTimezone(
            pastParsed,
            'America/New_York',
            locale: 'en',
          ),
          'Dec 20, 2026',
        );

        // Defensive clamp when requested date would exceed nowUtc.
        final futureIso = DateFormatter.statusDateToUtcIso(
          year: 2026,
          month: 12,
          day: 25,
          ianaTimezone: 'UTC',
          nowUtc: nowUtc,
        );
        expect(DateTime.parse(futureIso), nowUtc);
      },
    );
  });
}

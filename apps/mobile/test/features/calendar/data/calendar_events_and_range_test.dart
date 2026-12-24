import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/calendar/data/models/calendar_models.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

JobApplication _buildApplication({
  required String id,
  String companyName = 'Acme Corp',
  String positionTitle = 'Software Engineer',
  DateTime? appliedAt,
  DateTime? createdAt,
  DateTime? deletedAt,
}) {
  final created = createdAt ?? DateTime.utc(2026, 1, 1);
  return JobApplication(
    id: id,
    userId: 'user-1',
    companyName: companyName,
    positionTitle: positionTitle,
    status: ApplicationStatus.applied,
    appliedAt: appliedAt,
    createdAt: created,
    updatedAt: created,
    deletedAt: deletedAt,
  );
}

JobApplicationInterview _buildInterview({
  required String id,
  String applicationId = 'app-1',
  InterviewType type = InterviewType.technical,
  DateTime? scheduledAt,
  bool omitScheduledAt = false,
  String? timezone,
  String? location,
  String? notes,
}) {
  return JobApplicationInterview(
    id: id,
    applicationId: applicationId,
    type: type,
    scheduledAt: omitScheduledAt
        ? null
        : (scheduledAt ?? DateTime.utc(2026, 1, 5, 10)),
    timezone: timezone,
    location: location,
    notes: notes,
    createdAt: DateTime.utc(2026, 1, 1),
  );
}

void main() {
  setUpAll(DateFormatter.initialize);

  group('CalendarDay & CalendarVisibleGrid', () {
    test('resolves todayInTimezone across UTC day rollover boundaries', () {
      // 2026-12-31 20:00 EST (UTC-5) = 2027-01-01 01:00 UTC
      //                               = 2027-01-01 09:00 Asia/Manila (UTC+8)
      final instant = DateTime.utc(2027, 1, 1, 1, 0);

      expect(
        CalendarDay.todayInTimezone('America/New_York', nowUtc: instant),
        const CalendarDay(2026, 12, 31),
      );
      expect(
        CalendarDay.todayInTimezone('UTC', nowUtc: instant),
        const CalendarDay(2027, 1, 1),
      );
      expect(
        CalendarDay.todayInTimezone('Asia/Manila', nowUtc: instant),
        const CalendarDay(2027, 1, 1),
      );
    });

    test(
      'computes 42-day grid for Sunday-first and Monday-first locales across year boundary',
      () {
        // Dec 1, 2026 is a Tuesday (weekdayIndexSundayZero == 2).
        final sundayGrid = CalendarVisibleGrid.forMonth(
          year: 2026,
          month: 12,
          deviceTimezone: 'Asia/Manila',
          firstDayOfWeekIndex: 0,
        );
        expect(sundayGrid.days, hasLength(42));
        expect(sundayGrid.startDay, const CalendarDay(2026, 11, 29));
        expect(sundayGrid.endDay, const CalendarDay(2027, 1, 9));
        expect(sundayGrid.appliedFromWallClock, '2026-11-29T00:00:00.000');
        expect(sundayGrid.appliedToWallClock, '2027-01-09T23:59:59.999');
        // Asia/Manila is UTC+8 -> Nov 29 00:00 Manila == Nov 28 16:00 UTC.
        expect(sundayGrid.fromUtc, DateTime.utc(2026, 11, 28, 16, 0, 0));
        // Jan 9 23:59:59.999 Manila == Jan 9 15:59:59.999 UTC.
        expect(
          sundayGrid.toUtc,
          DateTime.utc(2027, 1, 9, 15, 59, 59, 999),
        );

        final mondayGrid = CalendarVisibleGrid.forMonth(
          year: 2026,
          month: 12,
          deviceTimezone: 'Europe/Madrid',
          firstDayOfWeekIndex: 1,
        );
        expect(mondayGrid.days, hasLength(42));
        expect(mondayGrid.startDay, const CalendarDay(2026, 11, 30));
        expect(mondayGrid.endDay, const CalendarDay(2027, 1, 10));
      },
    );

    test(
      'handles DST spring-forward, fall-back, leap years, and fractional offsets',
      () {
        // March 2026 in America/New_York crosses spring-forward DST (Mar 8).
        // Start: Mar 1 (EST, UTC-5) -> 2026-03-01T05:00:00.000Z
        // End:   Apr 11 (EDT, UTC-4) -> 2026-04-12T03:59:59.999Z
        final marchNy = CalendarVisibleGrid.forMonth(
          year: 2026,
          month: 3,
          deviceTimezone: 'America/New_York',
          firstDayOfWeekIndex: 0,
        );
        expect(marchNy.days, hasLength(42));
        expect(marchNy.days.toSet(), hasLength(42)); // Zero duplicate days
        expect(marchNy.startDay, const CalendarDay(2026, 3, 1));
        expect(marchNy.endDay, const CalendarDay(2026, 4, 11));
        expect(marchNy.fromUtc, DateTime.utc(2026, 3, 1, 5, 0, 0));
        expect(marchNy.toUtc, DateTime.utc(2026, 4, 12, 3, 59, 59, 999));

        // November 2026 in America/New_York crosses fall-back DST (Nov 1).
        // Nov 1 00:00 is still EDT (UTC-4) -> 2026-11-01T04:00:00.000Z
        // Dec 12 23:59:59.999 is EST (UTC-5) -> 2026-12-13T04:59:59.999Z
        final novNy = CalendarVisibleGrid.forMonth(
          year: 2026,
          month: 11,
          deviceTimezone: 'America/New_York',
          firstDayOfWeekIndex: 0,
        );
        expect(novNy.startDay, const CalendarDay(2026, 11, 1));
        expect(novNy.endDay, const CalendarDay(2026, 12, 12));
        expect(novNy.fromUtc, DateTime.utc(2026, 11, 1, 4, 0, 0));
        expect(novNy.toUtc, DateTime.utc(2026, 12, 13, 4, 59, 59, 999));

        // Leap year Feb 2028 includes Feb 29.
        final febLeap = CalendarVisibleGrid.forMonth(
          year: 2028,
          month: 2,
          deviceTimezone: 'Asia/Kathmandu', // +05:45 fractional offset
          firstDayOfWeekIndex: 0,
        );
        expect(febLeap.days, contains(const CalendarDay(2028, 2, 29)));
        expect(febLeap.startDay, const CalendarDay(2028, 1, 30));
        // Jan 30 00:00 +05:45 == Jan 29 18:15 UTC.
        expect(febLeap.fromUtc, DateTime.utc(2028, 1, 29, 18, 15, 0));
      },
    );
  });

  group('buildCalendarEventsByDay', () {
    test('builds a timed interview event with parent application metadata', () {
      final interview = _buildInterview(
        id: 'int-1',
        applicationId: 'app-1',
        type: InterviewType.technical,
        scheduledAt: DateTime.utc(2026, 1, 5, 10, 0),
        timezone: 'UTC',
        location: 'Google Meet',
        notes: 'System design round',
      );
      final app = _buildApplication(
        id: 'app-1',
        companyName: 'Globex',
        positionTitle: 'Staff Engineer',
      );

      final grouped = buildCalendarEventsByDay(
        interviews: [interview],
        appliedApplications: [app],
        applicationsById: {'app-1': app},
        deviceTimezone: 'UTC',
      );

      final dayEvents = grouped[const CalendarDay(2026, 1, 5)];
      expect(dayEvents, hasLength(1));
      final event = dayEvents!.single;
      expect(event.id, 'interview-int-1');
      expect(event.kind, CalendarEventKind.interview);
      expect(event.applicationId, 'app-1');
      expect(event.companyName, 'Globex');
      expect(event.positionTitle, 'Staff Engineer');
      expect(event.interviewType, InterviewType.technical);
      expect(event.location, 'Google Meet');
      expect(event.interviewNotes, 'System design round');
    });

    test('skips interviews without scheduledAt or with soft-deleted app', () {
      final unscheduled = _buildInterview(id: 'int-1', omitScheduledAt: true);
      final deletedInterview = _buildInterview(
        id: 'int-2',
        applicationId: 'app-del',
      );
      final deletedApp = _buildApplication(
        id: 'app-del',
        deletedAt: DateTime.utc(2026, 1, 2),
      );

      final grouped = buildCalendarEventsByDay(
        interviews: [unscheduled, deletedInterview],
        appliedApplications: [deletedApp],
        applicationsById: {'app-del': deletedApp},
        deviceTimezone: 'UTC',
      );

      expect(grouped, isEmpty);
    });

    test(
      'keeps interview with null company/position when parent app is missing',
      () {
        final interview = _buildInterview(
          id: 'int-1',
          applicationId: 'missing',
        );

        final grouped = buildCalendarEventsByDay(
          interviews: [interview],
          appliedApplications: const [],
          applicationsById: const {},
          deviceTimezone: 'UTC',
        );

        final event = grouped[const CalendarDay(2026, 1, 5)]!.single;
        expect(event.companyName, isNull);
        expect(event.positionTitle, isNull);
      },
    );

    test(
      'buckets an interview from another timezone onto the device-timezone day',
      () {
        // Mirrors calendar.spec.ts: 16:00 UTC is 01:00 next day in Asia/Tokyo (+9).
        final interview = _buildInterview(
          id: 'int-tz',
          applicationId: 'app-1',
          scheduledAt: DateTime.utc(2026, 12, 15, 16, 0),
          timezone: 'Asia/Tokyo',
        );
        final app = _buildApplication(
          id: 'app-1',
          companyName: 'Globex',
          appliedAt: DateTime.utc(2026, 12, 10, 12, 0),
        );

        // When device is UTC, interview lands on Dec 15.
        final utcGrouped = buildCalendarEventsByDay(
          interviews: [interview],
          appliedApplications: const [],
          applicationsById: {'app-1': app},
          deviceTimezone: 'UTC',
        );
        expect(utcGrouped[const CalendarDay(2026, 12, 15)], hasLength(1));
        expect(utcGrouped[const CalendarDay(2026, 12, 16)], isNull);

        // When device is Asia/Tokyo, the exact same instant lands on Dec 16.
        final tokyoGrouped = buildCalendarEventsByDay(
          interviews: [interview],
          appliedApplications: const [],
          applicationsById: {'app-1': app},
          deviceTimezone: 'Asia/Tokyo',
        );
        expect(tokyoGrouped[const CalendarDay(2026, 12, 15)], isNull);
        expect(tokyoGrouped[const CalendarDay(2026, 12, 16)], hasLength(1));
      },
    );

    test(
      'builds applied events using appliedAt with fallback to createdAt and sorts applied before timed interviews',
      () {
        final appWithApplied = _buildApplication(
          id: 'app-1',
          companyName: 'Globex',
          appliedAt: DateTime.utc(2026, 1, 10, 12, 0),
          createdAt: DateTime.utc(2026, 1, 1, 0, 0),
        );
        final appFallback = _buildApplication(
          id: 'app-2',
          companyName: 'Acme',
          appliedAt: null,
          createdAt: DateTime.utc(2026, 1, 10, 12, 0),
        );
        final lateInterview = _buildInterview(
          id: 'int-late',
          applicationId: 'app-1',
          scheduledAt: DateTime.utc(2026, 1, 10, 16, 0),
        );
        final earlyInterview = _buildInterview(
          id: 'int-early',
          applicationId: 'app-2',
          scheduledAt: DateTime.utc(2026, 1, 10, 9, 0),
        );

        final grouped = buildCalendarEventsByDay(
          interviews: [lateInterview, earlyInterview],
          appliedApplications: [appWithApplied, appFallback],
          applicationsById: {
            'app-1': appWithApplied,
            'app-2': appFallback,
          },
          deviceTimezone: 'UTC',
        );

        final events = grouped[const CalendarDay(2026, 1, 10)]!;
        expect(events.map((e) => e.id).toList(), [
          'applied-app-2', // Acme (alphabetical before Globex)
          'applied-app-1', // Globex
          'interview-int-early', // 09:00 UTC
          'interview-int-late', // 16:00 UTC
        ]);
      },
    );
  });
}

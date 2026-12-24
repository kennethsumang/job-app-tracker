import 'package:flutter/foundation.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';
import 'package:timezone/timezone.dart' as tz;

/// Kind of event rendered on the calendar, matching `CalendarEventKind` in
/// `apps/web/src/features/app/features/calendar/types.ts`.
enum CalendarEventKind {
  applied,
  interview,
}

/// Pure calendar date `(year, month, day)` with no time-of-day or host-OS
/// timezone ambiguity.
///
/// All day arithmetic uses `DateTime.utc` so DST spring-forward/fall-back
/// transitions (23h/25h days) never skip or duplicate calendar dates.
@immutable
class CalendarDay implements Comparable<CalendarDay> {
  const CalendarDay(this.year, this.month, this.day);

  factory CalendarDay.fromDateTime(DateTime dateTime) {
    return CalendarDay(dateTime.year, dateTime.month, dateTime.day);
  }

  /// Resolves today's calendar date in [ianaTimezone].
  factory CalendarDay.todayInTimezone(
    String ianaTimezone, {
    DateTime? nowUtc,
  }) {
    final zoned = DateFormatter.toZonedDateTime(
      (nowUtc ?? DateTime.now()).toUtc(),
      ianaTimezone,
    );
    return CalendarDay(zoned.year, zoned.month, zoned.day);
  }

  final int year;
  final int month;
  final int day;

  /// Day-of-week index matching `MaterialLocalizations.firstDayOfWeekIndex`:
  /// `0` = Sunday, `1` = Monday, ..., `6` = Saturday.
  int get weekdayIndexSundayZero => DateTime.utc(year, month, day).weekday % 7;

  /// Adds [deltaDays] using UTC Gregorian calendar math (DST-safe).
  CalendarDay addDays(int deltaDays) {
    final shifted = DateTime.utc(year, month, day + deltaDays);
    return CalendarDay(shifted.year, shifted.month, shifted.day);
  }

  /// Formats as `YYYY-MM-DD`.
  String get isoDate {
    final y = year.toString().padLeft(4, '0');
    final m = month.toString().padLeft(2, '0');
    final d = day.toString().padLeft(2, '0');
    return '$y-$m-$d';
  }

  /// Naive wall-clock start of day (`YYYY-MM-DDT00:00:00.000`) for
  /// `GET /api/applications` `appliedFrom`.
  String toWallClockStartIso() => '${isoDate}T00:00:00.000';

  /// Naive wall-clock end of day (`YYYY-MM-DDT23:59:59.999`) for
  /// `GET /api/applications` `appliedTo`.
  String toWallClockEndIso() => '${isoDate}T23:59:59.999';

  /// Converts to a local `DateTime(year, month, day)` for `DateFormat` calls
  /// that format a pure calendar date label (month/weekday/day).
  DateTime toLocalDate() => DateTime(year, month, day);

  bool isInMonth(int targetYear, int targetMonth) =>
      year == targetYear && month == targetMonth;

  @override
  int compareTo(CalendarDay other) {
    final yearDiff = year.compareTo(other.year);
    if (yearDiff != 0) return yearDiff;
    final monthDiff = month.compareTo(other.month);
    if (monthDiff != 0) return monthDiff;
    return day.compareTo(other.day);
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other is CalendarDay &&
            other.year == year &&
            other.month == month &&
            other.day == day);
  }

  @override
  int get hashCode => Object.hash(year, month, day);

  @override
  String toString() => 'CalendarDay($isoDate)';
}

/// A 6-week (42-day) month grid and its exact timezone-converted query bounds.
@immutable
class CalendarVisibleGrid {
  const CalendarVisibleGrid._({
    required this.focusedYear,
    required this.focusedMonth,
    required this.firstDayOfWeekIndex,
    required this.deviceTimezone,
    required this.days,
    required this.fromUtc,
    required this.toUtc,
  });

  /// Builds the 42-day visible grid for ([year], [month]) starting on
  /// [firstDayOfWeekIndex] (`0` = Sunday .. `6` = Saturday), computing exact
  /// UTC range boundaries in [deviceTimezone].
  factory CalendarVisibleGrid.forMonth({
    required int year,
    required int month,
    required String deviceTimezone,
    int firstDayOfWeekIndex = 0,
  }) {
    final normalizedTz =
        TimezoneUtils.normalizeIanaTimezone(deviceTimezone) ?? 'UTC';
    final normalizedFirstDow = ((firstDayOfWeekIndex % 7) + 7) % 7;

    final firstOfMonth = CalendarDay(year, month, 1);
    final leadingDays =
        (firstOfMonth.weekdayIndexSundayZero - normalizedFirstDow + 7) % 7;
    final gridStart = firstOfMonth.addDays(-leadingDays);
    final days = List<CalendarDay>.unmodifiable(
      List<CalendarDay>.generate(42, gridStart.addDays),
    );
    final gridEndExclusive = days.last.addDays(1);

    final location = DateFormatter.tryGetLocation(normalizedTz) ?? tz.UTC;
    final fromUtc = tz.TZDateTime(
      location,
      gridStart.year,
      gridStart.month,
      gridStart.day,
    ).toUtc();
    // Compute start of the next local day in `location` and subtract 1 ms in
    // UTC so DST spring-forward (23h) and fall-back (25h) boundary days are
    // covered to the exact millisecond.
    final toUtc = tz.TZDateTime(
      location,
      gridEndExclusive.year,
      gridEndExclusive.month,
      gridEndExclusive.day,
    ).toUtc().subtract(const Duration(milliseconds: 1));

    return CalendarVisibleGrid._(
      focusedYear: year,
      focusedMonth: month,
      firstDayOfWeekIndex: normalizedFirstDow,
      deviceTimezone: normalizedTz,
      days: days,
      fromUtc: fromUtc,
      toUtc: toUtc,
    );
  }

  final int focusedYear;
  final int focusedMonth;
  final int firstDayOfWeekIndex;
  final String deviceTimezone;
  final List<CalendarDay> days;

  /// Inclusive UTC start instant of the first visible cell (`00:00:00.000` in
  /// [deviceTimezone]), sent to `GET /api/interviews`.
  final DateTime fromUtc;

  /// Inclusive UTC end instant of the last visible cell (`23:59:59.999` in
  /// [deviceTimezone]), sent to `GET /api/interviews`.
  final DateTime toUtc;

  CalendarDay get startDay => days.first;
  CalendarDay get endDay => days.last;

  /// Wall-clock start string sent to `GET /api/applications` (`appliedFrom`).
  String get appliedFromWallClock => startDay.toWallClockStartIso();

  /// Wall-clock end string sent to `GET /api/applications` (`appliedTo`).
  String get appliedToWallClock => endDay.toWallClockEndIso();

  /// Deterministic cache key for this exact visible range and timezone.
  String get rangeKey =>
      '${startDay.isoDate}..${endDay.isoDate}::$deviceTimezone';
}

/// A single event rendered on the calendar grid and inside the day-detail
/// dialog, mirroring `CalendarEventExtendedProps` in `apps/web`.
@immutable
class CalendarEvent {
  const CalendarEvent({
    required this.id,
    required this.kind,
    required this.localDay,
    required this.applicationId,
    this.application,
    this.companyName,
    this.positionTitle,
    this.interviewId,
    this.interviewType,
    this.scheduledAtUtc,
    this.interviewTimezone,
    this.location,
    this.interviewNotes,
  });

  final String id;
  final CalendarEventKind kind;

  /// Calendar day in the active `deviceTimezone` where this event lands.
  final CalendarDay localDay;
  final String applicationId;

  /// Resolved parent [JobApplication], passed as navigation `extra` so
  /// `ApplicationDetailScreen` renders immediately even if offline.
  final JobApplication? application;

  /// Company name, or `null` when the parent application could not be resolved
  /// (presentation layer renders localized `"Unknown"`).
  final String? companyName;

  /// Position title, or `null` when the parent application could not be
  /// resolved (presentation layer renders localized `"Unknown"`).
  final String? positionTitle;

  final String? interviewId;
  final InterviewType? interviewType;
  final DateTime? scheduledAtUtc;
  final String? interviewTimezone;
  final String? location;
  final String? interviewNotes;

  bool get isInterview => kind == CalendarEventKind.interview;

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other is CalendarEvent &&
            other.id == id &&
            other.kind == kind &&
            other.localDay == localDay &&
            other.applicationId == applicationId &&
            other.companyName == companyName &&
            other.positionTitle == positionTitle &&
            other.interviewId == interviewId &&
            other.interviewType == interviewType &&
            other.scheduledAtUtc == scheduledAtUtc &&
            other.interviewTimezone == interviewTimezone &&
            other.location == location &&
            other.interviewNotes == interviewNotes);
  }

  @override
  int get hashCode => Object.hash(
    id,
    kind,
    localDay,
    applicationId,
    companyName,
    positionTitle,
    interviewId,
    interviewType,
    scheduledAtUtc,
    interviewTimezone,
    location,
    interviewNotes,
  );
}

/// Projects raw interviews and applied applications into day-bucketed
/// [CalendarEvent]s in [deviceTimezone].
///
/// Mirrors `buildCalendarEvents` in
/// `apps/web/src/features/app/features/calendar/utils/calendar-events.ts` and
/// the device-timezone day-bucketing verified by `calendar.spec.ts`:
/// - Interviews without `scheduledAt` or belonging to a soft-deleted
///   application are skipped.
/// - Soft-deleted applications are skipped for applied events.
/// - Both interview `scheduledAt` and application `appliedAt ?? createdAt` are
///   bucketed onto their calendar day in [deviceTimezone].
/// - Within each day, all-day `applied` events are ordered first (by company
///   name, then ID), followed by timed `interview` events chronologically by
///   `scheduledAtUtc` ascending (then ID).
Map<CalendarDay, List<CalendarEvent>> buildCalendarEventsByDay({
  required List<JobApplicationInterview> interviews,
  required List<JobApplication> appliedApplications,
  required Map<String, JobApplication> applicationsById,
  required String deviceTimezone,
}) {
  final normalizedTz =
      TimezoneUtils.normalizeIanaTimezone(deviceTimezone) ?? 'UTC';

  final appMap = <String, JobApplication>{
    ...applicationsById,
    for (final app in appliedApplications) app.id: app,
  };

  final grouped = <CalendarDay, List<CalendarEvent>>{};

  for (final interview in interviews) {
    final scheduledAt = interview.scheduledAt;
    if (scheduledAt == null) continue;

    final application = appMap[interview.applicationId];
    // Skip when the application is explicitly soft-deleted (not when it is
    // simply missing from the date-range filter).
    if (application?.isDeleted == true) continue;

    final utcInstant = scheduledAt.toUtc();
    final zoned = DateFormatter.toZonedDateTime(utcInstant, normalizedTz);
    final localDay = CalendarDay(zoned.year, zoned.month, zoned.day);

    final event = CalendarEvent(
      id: 'interview-${interview.id}',
      kind: CalendarEventKind.interview,
      localDay: localDay,
      applicationId: interview.applicationId,
      application: application,
      companyName: application?.companyName,
      positionTitle: application?.positionTitle,
      interviewId: interview.id,
      interviewType: interview.type,
      scheduledAtUtc: utcInstant,
      interviewTimezone: interview.timezone,
      location: interview.location,
      interviewNotes: interview.notes,
    );

    (grouped[localDay] ??= <CalendarEvent>[]).add(event);
  }

  for (final application in appliedApplications) {
    if (application.isDeleted) continue;

    final appliedInstant = (application.appliedAt ?? application.createdAt)
        .toUtc();
    final zoned = DateFormatter.toZonedDateTime(appliedInstant, normalizedTz);
    final localDay = CalendarDay(zoned.year, zoned.month, zoned.day);

    final event = CalendarEvent(
      id: 'applied-${application.id}',
      kind: CalendarEventKind.applied,
      localDay: localDay,
      applicationId: application.id,
      application: application,
      companyName: application.companyName,
      positionTitle: application.positionTitle,
    );

    (grouped[localDay] ??= <CalendarEvent>[]).add(event);
  }

  return Map<CalendarDay, List<CalendarEvent>>.unmodifiable({
    for (final entry in grouped.entries)
      entry.key: List<CalendarEvent>.unmodifiable(
        entry.value..sort(_compareEventsWithinDay),
      ),
  });
}

int _compareEventsWithinDay(CalendarEvent a, CalendarEvent b) {
  // All-day applied events appear before timed interviews.
  if (a.kind != b.kind) {
    return a.kind == CalendarEventKind.applied ? -1 : 1;
  }
  if (a.kind == CalendarEventKind.interview) {
    final timeA = a.scheduledAtUtc;
    final timeB = b.scheduledAtUtc;
    if (timeA != null && timeB != null) {
      final diff = timeA.compareTo(timeB);
      if (diff != 0) return diff;
    }
  } else {
    final companyDiff = (a.companyName ?? '').toLowerCase().compareTo(
      (b.companyName ?? '').toLowerCase(),
    );
    if (companyDiff != 0) return companyDiff;
  }
  return a.id.compareTo(b.id);
}

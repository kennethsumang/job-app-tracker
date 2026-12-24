import 'package:intl/intl.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/theme/calendar_colors.dart';
import 'package:mobile/features/calendar/data/models/calendar_models.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Maximum number of event rows/indicators displayed inside a single day cell
/// before collapsing into a `+N more` indicator (matches FullCalendar's
/// `dayMaxEvents={3}`).
const int kCalendarDayMaxVisibleEvents = 3;

/// Interactive 6-week (42-day) Material 3 month calendar grid replicating
/// FullCalendar's `dayGridMonth` view with WCAG 2.1 AA contrast, merged
/// per-day screen-reader semantics, and responsive phone/tablet event pills.
class CalendarMonthGrid extends StatelessWidget {
  const CalendarMonthGrid({
    super.key,
    required this.grid,
    required this.today,
    required this.eventsByDay,
    required this.onSelectDay,
  });

  final CalendarVisibleGrid grid;
  final CalendarDay today;
  final Map<CalendarDay, List<CalendarEvent>> eventsByDay;
  final ValueChanged<CalendarDay> onSelectDay;

  List<String> _weekdayLabels(String locale) {
    final safeLocale = DateFormat.localeExists(locale) ? locale : 'en';
    final formatter = DateFormat.E(safeLocale);
    // 2026-01-04 is a known Sunday.
    final baseSunday = DateTime.utc(2026, 1, 4);
    return List<String>.generate(7, (col) {
      final offset = (grid.firstDayOfWeekIndex + col) % 7;
      return formatter.format(baseSunday.add(Duration(days: offset)));
    }, growable: false);
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final calendarColors =
        theme.extension<AppCalendarColors>() ?? AppCalendarColors.light;
    final locale = Localizations.localeOf(context).languageCode;
    final weekdays = _weekdayLabels(locale);

    return LayoutBuilder(
      builder: (context, constraints) {
        final isWide = constraints.maxWidth >= 600;

        return DecoratedBox(
          decoration: BoxDecoration(
            color: colorScheme.surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: colorScheme.outlineVariant),
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(11),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                // Weekday header row
                ExcludeSemantics(
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: colorScheme.surfaceContainerLow,
                      border: Border(
                        bottom: BorderSide(color: colorScheme.outlineVariant),
                      ),
                    ),
                    child: Row(
                      children: [
                        for (final label in weekdays)
                          Expanded(
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                vertical: 10,
                                horizontal: 2,
                              ),
                              child: Text(
                                label,
                                textAlign: TextAlign.center,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: theme.textTheme.labelMedium?.copyWith(
                                  fontWeight: FontWeight.w600,
                                  color: colorScheme.onSurfaceVariant,
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ),

                // 6 rows x 7 columns of day cells
                for (var week = 0; week < 6; week++)
                  IntrinsicHeight(
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        for (var col = 0; col < 7; col++)
                          Expanded(
                            child: _CalendarDayCell(
                              day: grid.days[week * 7 + col],
                              isInFocusedMonth: grid.days[week * 7 + col]
                                  .isInMonth(
                                    grid.focusedYear,
                                    grid.focusedMonth,
                                  ),
                              isToday: grid.days[week * 7 + col] == today,
                              events:
                                  eventsByDay[grid.days[week * 7 + col]] ??
                                  const <CalendarEvent>[],
                              isWide: isWide,
                              showRightBorder: col < 6,
                              showBottomBorder: week < 5,
                              calendarColors: calendarColors,
                              locale: locale,
                              onTap: () => onSelectDay(
                                grid.days[week * 7 + col],
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _CalendarDayCell extends StatelessWidget {
  const _CalendarDayCell({
    required this.day,
    required this.isInFocusedMonth,
    required this.isToday,
    required this.events,
    required this.isWide,
    required this.showRightBorder,
    required this.showBottomBorder,
    required this.calendarColors,
    required this.locale,
    required this.onTap,
  });

  final CalendarDay day;
  final bool isInFocusedMonth;
  final bool isToday;
  final List<CalendarEvent> events;
  final bool isWide;
  final bool showRightBorder;
  final bool showBottomBorder;
  final AppCalendarColors calendarColors;
  final String locale;
  final VoidCallback onTap;

  String _buildSemanticLabel(BuildContext context) {
    final l10n = context.l10n;
    final safeLocale = DateFormat.localeExists(locale) ? locale : 'en';
    final fullDate = DateFormat.yMMMMEEEEd(
      safeLocale,
    ).format(day.toLocalDate());
    final eventSummary = events.isEmpty
        ? l10n.calendarDayNoEvents
        : l10n.calendarDayEventCount(events.length);

    return isToday
        ? l10n.calendarDayTodaySemantics(fullDate, eventSummary)
        : l10n.calendarDaySemantics(fullDate, eventSummary);
  }

  String _eventPillLabel(BuildContext context, CalendarEvent event) {
    final l10n = context.l10n;
    final company = event.companyName ?? l10n.calendarUnknown;
    final kindLabel = event.isInterview
        ? (event.interviewType ?? InterviewType.other).localizedLabel(l10n)
        : l10n.calendarEventApplied;
    return l10n.calendarEventTitle(kindLabel, company);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final borderSide = BorderSide(
      color: colorScheme.outlineVariant.withValues(alpha: 0.7),
    );

    final visibleEvents = events.length > kCalendarDayMaxVisibleEvents
        ? events.sublist(0, kCalendarDayMaxVisibleEvents)
        : events;
    final overflowCount = events.length - visibleEvents.length;

    return Semantics(
      button: true,
      selected: isToday,
      label: _buildSemanticLabel(context),
      excludeSemantics: true,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: isInFocusedMonth
              ? colorScheme.surface
              : colorScheme.surfaceContainerLowest,
          border: Border(
            right: showRightBorder ? borderSide : BorderSide.none,
            bottom: showBottomBorder ? borderSide : BorderSide.none,
          ),
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: onTap,
            child: ConstrainedBox(
              constraints: BoxConstraints(minHeight: isWide ? 96 : 60),
              child: Padding(
                padding: EdgeInsets.symmetric(
                  horizontal: isWide ? 6 : 3,
                  vertical: isWide ? 6 : 5,
                ),
                child: Column(
                  crossAxisAlignment: isWide
                      ? CrossAxisAlignment.stretch
                      : CrossAxisAlignment.center,
                  children: [
                    // Day number (circular primary badge for Today)
                    Align(
                      alignment: isWide
                          ? Alignment.centerRight
                          : Alignment.center,
                      child: isToday
                          ? DecoratedBox(
                              decoration: BoxDecoration(
                                color: colorScheme.primary,
                                shape: BoxShape.circle,
                              ),
                              child: ConstrainedBox(
                                constraints: const BoxConstraints(
                                  minWidth: 26,
                                  minHeight: 26,
                                ),
                                child: Padding(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 4,
                                    vertical: 2,
                                  ),
                                  child: Center(
                                    widthFactor: 1,
                                    heightFactor: 1,
                                    child: Text(
                                      '${day.day}',
                                      style: theme.textTheme.labelMedium
                                          ?.copyWith(
                                            color: colorScheme.onPrimary,
                                            fontWeight: FontWeight.w700,
                                          ),
                                    ),
                                  ),
                                ),
                              ),
                            )
                          : Padding(
                              padding: const EdgeInsets.symmetric(vertical: 3),
                              child: Text(
                                '${day.day}',
                                style: theme.textTheme.labelMedium?.copyWith(
                                  fontWeight: isInFocusedMonth
                                      ? FontWeight.w600
                                      : FontWeight.w400,
                                  color: isInFocusedMonth
                                      ? colorScheme.onSurface
                                      : colorScheme.onSurfaceVariant.withValues(
                                          alpha: 0.72,
                                        ),
                                ),
                              ),
                            ),
                    ),

                    if (visibleEvents.isNotEmpty) ...[
                      SizedBox(height: isWide ? 4 : 3),
                      if (isWide)
                        for (final event in visibleEvents) ...[
                          _WideEventPill(
                            label: _eventPillLabel(context, event),
                            isInterview: event.isInterview,
                            palette: event.isInterview
                                ? calendarColors.interview
                                : calendarColors.applied,
                          ),
                          const SizedBox(height: 3),
                        ]
                      else
                        for (final event in visibleEvents) ...[
                          _CompactEventBar(
                            isInterview: event.isInterview,
                            palette: event.isInterview
                                ? calendarColors.interview
                                : calendarColors.applied,
                          ),
                          const SizedBox(height: 2),
                        ],
                      if (overflowCount > 0)
                        Text(
                          isWide
                              ? l10n.calendarMoreEvents(overflowCount)
                              : '+$overflowCount',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: theme.textTheme.labelSmall?.copyWith(
                            color: colorScheme.onSurfaceVariant,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _WideEventPill extends StatelessWidget {
  const _WideEventPill({
    required this.label,
    required this.isInterview,
    required this.palette,
  });

  final String label;
  final bool isInterview;
  final CalendarEventPalette palette;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return DecoratedBox(
      decoration: BoxDecoration(
        color: palette.pillBackground,
        borderRadius: BorderRadius.circular(4),
        border: Border.all(color: palette.pillBorder),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
        child: Row(
          children: [
            Icon(
              isInterview ? Icons.event_rounded : Icons.work_rounded,
              size: 11,
              color: palette.pillForeground,
            ),
            const SizedBox(width: 4),
            Expanded(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: theme.textTheme.labelSmall?.copyWith(
                  color: palette.pillForeground,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Compact indicator bar for narrow mobile phone day cells:
/// - Interview events use a solid high-contrast capsule bar.
/// - Applied events use a bordered tinted capsule bar with a distinct stroke so
///   categories remain distinguishable even without relying solely on hue.
class _CompactEventBar extends StatelessWidget {
  const _CompactEventBar({
    required this.isInterview,
    required this.palette,
  });

  final bool isInterview;
  final CalendarEventPalette palette;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 6,
      width: double.infinity,
      decoration: BoxDecoration(
        color: isInterview ? palette.badgeBackground : palette.pillBackground,
        borderRadius: BorderRadius.circular(3),
        border: isInterview
            ? null
            : Border.all(color: palette.badgeBackground, width: 1.5),
      ),
    );
  }
}

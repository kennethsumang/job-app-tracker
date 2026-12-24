import 'package:intl/intl.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/theme/calendar_colors.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/features/calendar/data/models/calendar_models.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Modal dialog listing every calendar event on a selected day, replicating
/// `apps/web/src/features/app/features/calendar/components/CalendarEventDetailDialog.tsx`.
///
/// Tapping an event closes the dialog and invokes [onSelectEvent] to navigate
/// to the parent application's detail screen.
class CalendarDayEventsDialog extends StatelessWidget {
  const CalendarDayEventsDialog({
    super.key,
    required this.day,
    required this.events,
    required this.deviceTimezone,
    required this.onSelectEvent,
  });

  final CalendarDay day;
  final List<CalendarEvent> events;
  final String deviceTimezone;
  final ValueChanged<CalendarEvent> onSelectEvent;

  static Future<void> show(
    BuildContext context, {
    required CalendarDay day,
    required List<CalendarEvent> events,
    required String deviceTimezone,
    required ValueChanged<CalendarEvent> onSelectEvent,
  }) {
    return showDialog<void>(
      context: context,
      builder: (dialogContext) => CalendarDayEventsDialog(
        day: day,
        events: events,
        deviceTimezone: deviceTimezone,
        onSelectEvent: (event) {
          Navigator.of(dialogContext).pop();
          onSelectEvent(event);
        },
      ),
    );
  }

  String _formatDateHeader(String locale) {
    final safeLocale = DateFormat.localeExists(locale) ? locale : 'en';
    final raw = DateFormat.yMMMMEEEEd(safeLocale).format(day.toLocalDate());
    if (raw.isEmpty) return raw;
    return raw[0].toUpperCase() + raw.substring(1);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final calendarColors =
        theme.extension<AppCalendarColors>() ?? AppCalendarColors.light;
    final locale = Localizations.localeOf(context).languageCode;
    final maxDialogHeight = MediaQuery.sizeOf(context).height * 0.78;

    return Dialog(
      insetPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      clipBehavior: Clip.antiAlias,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxWidth: 520,
          maxHeight: maxDialogHeight,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Title header
            Padding(
              padding: const EdgeInsets.fromLTRB(20, 14, 8, 14),
              child: Row(
                children: [
                  Expanded(
                    child: Semantics(
                      header: true,
                      child: Text(
                        _formatDateHeader(locale),
                        style: theme.textTheme.titleMedium?.copyWith(
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ),
                  IconButton(
                    tooltip: l10n.calendarDialogClose,
                    onPressed: () => Navigator.of(context).pop(),
                    icon: const Icon(Icons.close_rounded),
                  ),
                ],
              ),
            ),
            Divider(height: 1, color: colorScheme.outlineVariant),

            // Body
            if (events.isEmpty)
              Padding(
                padding: const EdgeInsets.all(28),
                child: Text(
                  l10n.calendarDialogEmpty,
                  textAlign: TextAlign.center,
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: colorScheme.onSurfaceVariant,
                  ),
                ),
              )
            else
              Flexible(
                child: ListView.separated(
                  shrinkWrap: true,
                  padding: EdgeInsets.zero,
                  itemCount: events.length,
                  separatorBuilder: (_, _) =>
                      Divider(height: 1, color: colorScheme.outlineVariant),
                  itemBuilder: (context, index) {
                    final event = events[index];
                    return _CalendarEventRow(
                      event: event,
                      deviceTimezone: deviceTimezone,
                      locale: locale,
                      palette: event.isInterview
                          ? calendarColors.interview
                          : calendarColors.applied,
                      onTap: () => onSelectEvent(event),
                    );
                  },
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _CalendarEventRow extends StatelessWidget {
  const _CalendarEventRow({
    required this.event,
    required this.deviceTimezone,
    required this.locale,
    required this.palette,
    required this.onTap,
  });

  final CalendarEvent event;
  final String deviceTimezone;
  final String locale;
  final CalendarEventPalette palette;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    final isInterview = event.isInterview;
    final primaryText = isInterview
        ? l10n.calendarDialogInterviewPrimary(
            (event.interviewType ?? InterviewType.other).localizedLabel(l10n),
          )
        : l10n.calendarEventApplied;
    final chipLabel = isInterview
        ? l10n.calendarEventInterview
        : l10n.calendarEventApplied;

    final company = event.companyName ?? l10n.calendarUnknown;
    final position = event.positionTitle ?? l10n.calendarUnknown;
    final secondaryLines = <String>[
      l10n.calendarDialogCompanyPosition(company, position),
    ];

    if (isInterview) {
      if (event.scheduledAtUtc != null) {
        secondaryLines.add(
          DateFormatter.formatTimeInTimezone(
            event.scheduledAtUtc!,
            deviceTimezone,
            locale: locale,
          ),
        );
      }
      final location = event.location?.trim();
      if (location != null && location.isNotEmpty) {
        secondaryLines.add(location);
      }
    }

    final notes = isInterview ? event.interviewNotes?.trim() : null;

    final semanticParts = <String>[
      primaryText,
      ...secondaryLines,
      if (notes != null && notes.isNotEmpty) notes,
    ];

    return Semantics(
      button: true,
      label: semanticParts.join(', '),
      excludeSemantics: true,
      child: InkWell(
        onTap: onTap,
        child: ConstrainedBox(
          constraints: const BoxConstraints(minHeight: 56),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Padding(
                  padding: const EdgeInsets.only(top: 2),
                  child: Icon(
                    isInterview ? Icons.event_rounded : Icons.work_rounded,
                    size: 20,
                    color: palette.iconColor,
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Wrap(
                        spacing: 8,
                        runSpacing: 4,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          Text(
                            primaryText,
                            style: theme.textTheme.bodyLarge?.copyWith(
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          DecoratedBox(
                            decoration: BoxDecoration(
                              color: palette.badgeBackground,
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Padding(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 8,
                                vertical: 2,
                              ),
                              child: Text(
                                chipLabel,
                                style: theme.textTheme.labelSmall?.copyWith(
                                  color: palette.badgeForeground,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      for (final line in secondaryLines)
                        Text(
                          line,
                          style: theme.textTheme.bodyMedium?.copyWith(
                            color: colorScheme.onSurfaceVariant,
                          ),
                        ),
                      if (notes != null && notes.isNotEmpty) ...[
                        const SizedBox(height: 4),
                        Text(
                          notes,
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: colorScheme.onSurfaceVariant,
                            fontStyle: FontStyle.italic,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Padding(
                  padding: const EdgeInsets.only(top: 2),
                  child: Icon(
                    Icons.chevron_right_rounded,
                    color: colorScheme.onSurfaceVariant,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

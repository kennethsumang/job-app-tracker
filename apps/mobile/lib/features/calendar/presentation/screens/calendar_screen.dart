import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/theme/calendar_colors.dart';
import 'package:mobile/features/applications/application/application_error_humanizer.dart';
import 'package:mobile/features/calendar/application/calendar_notifier.dart';
import 'package:mobile/features/calendar/data/models/calendar_models.dart';
import 'package:mobile/features/calendar/presentation/widgets/calendar_day_events_dialog.dart';
import 'package:mobile/features/calendar/presentation/widgets/calendar_month_grid.dart';
import 'package:mobile/features/calendar/presentation/widgets/calendar_toolbar.dart';

/// Authenticated Calendar screen (`/app/calendar`), replicating
/// `apps/web/src/features/app/features/calendar/pages/CalendarPage.tsx` and
/// `CalendarView.tsx`.
class CalendarScreen extends ConsumerStatefulWidget {
  const CalendarScreen({super.key});

  @override
  ConsumerState<CalendarScreen> createState() => _CalendarScreenState();
}

class _CalendarScreenState extends ConsumerState<CalendarScreen> {
  int? _syncedFirstDayOfWeek;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final firstDow = MaterialLocalizations.of(context).firstDayOfWeekIndex;
    if (_syncedFirstDayOfWeek != firstDow) {
      _syncedFirstDayOfWeek = firstDow;
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        ref.read(calendarProvider.notifier).setFirstDayOfWeek(firstDow);
      });
    }
  }

  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _handleRefresh() async {
    final error = await ref.read(calendarProvider.notifier).refresh();
    if (error != null && mounted) {
      _showMessage(humanizeApplicationError(error, context.l10n));
    }
  }

  void _handleOpenDayDialog(CalendarDay day, CalendarState state) {
    final events = state.eventsForDay(day);
    CalendarDayEventsDialog.show(
      context,
      day: day,
      events: events,
      deviceTimezone: state.deviceTimezone,
      onSelectEvent: (event) {
        context.push(
          AppRoutes.applicationDetail(event.applicationId),
          extra: event.application,
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final calendarColors =
        theme.extension<AppCalendarColors>() ?? AppCalendarColors.light;
    final disableAnimations = MediaQuery.disableAnimationsOf(context);

    final state = ref.watch(calendarProvider);
    final notifier = ref.read(calendarProvider.notifier);
    final isBusy = state.isLoadingInitial || state.isRefreshing;

    return Scaffold(
      body: RefreshIndicator(
        onRefresh: _handleRefresh,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 960),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Header row: Calendar title + non-blocking loading caption
                  Row(
                    children: [
                      Expanded(
                        child: Semantics(
                          header: true,
                          child: Text(
                            l10n.calendarTitle,
                            style: theme.textTheme.headlineSmall?.copyWith(
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                      ),
                      if (isBusy)
                        Semantics(
                          liveRegion: true,
                          label: l10n.calendarLoading,
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              if (!disableAnimations) ...[
                                const SizedBox(
                                  width: 16,
                                  height: 16,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                  ),
                                ),
                                const SizedBox(width: 8),
                              ],
                              Text(
                                l10n.calendarLoading,
                                style: theme.textTheme.bodySmall?.copyWith(
                                  color: colorScheme.onSurfaceVariant,
                                ),
                              ),
                            ],
                          ),
                        ),
                    ],
                  ),
                  const SizedBox(height: 12),

                  // Month navigation toolbar
                  CalendarToolbar(
                    focusedYear: state.focusedYear,
                    focusedMonth: state.focusedMonth,
                    isViewingCurrentMonth: state.isViewingCurrentMonth,
                    onPreviousMonth: notifier.goToPreviousMonth,
                    onNextMonth: notifier.goToNextMonth,
                    onToday: notifier.goToToday,
                  ),

                  if (isBusy && !disableAnimations) ...[
                    const SizedBox(height: 10),
                    const LinearProgressIndicator(minHeight: 2),
                    const SizedBox(height: 10),
                  ] else
                    const SizedBox(height: 14),

                  // Non-blocking inline offline / error retry card (only shown
                  // when the active range failed with no cached events).
                  if (state.hasErrorWithoutData) ...[
                    _CalendarErrorCard(
                      message: humanizeApplicationError(state.error!, l10n),
                      retryLabel: l10n.applicationsRetry,
                      onRetry: notifier.retry,
                    ),
                    const SizedBox(height: 12),
                  ],

                  // 6x7 Month Grid
                  CalendarMonthGrid(
                    grid: state.grid,
                    today: state.today,
                    eventsByDay: state.eventsByDay,
                    onSelectDay: (day) => _handleOpenDayDialog(day, state),
                  ),

                  const SizedBox(height: 12),

                  // Accessible color + shape/icon legend
                  _CalendarLegend(calendarColors: calendarColors),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _CalendarLegend extends StatelessWidget {
  const _CalendarLegend({required this.calendarColors});

  final AppCalendarColors calendarColors;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Wrap(
      spacing: 16,
      runSpacing: 8,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: [
        _LegendItem(
          label: l10n.calendarEventInterview,
          icon: Icons.event_rounded,
          isFilledIndicator: true,
          palette: calendarColors.interview,
          textColor: colorScheme.onSurfaceVariant,
        ),
        _LegendItem(
          label: l10n.calendarEventApplied,
          icon: Icons.work_rounded,
          isFilledIndicator: false,
          palette: calendarColors.applied,
          textColor: colorScheme.onSurfaceVariant,
        ),
      ],
    );
  }
}

class _LegendItem extends StatelessWidget {
  const _LegendItem({
    required this.label,
    required this.icon,
    required this.isFilledIndicator,
    required this.palette,
    required this.textColor,
  });

  final String label;
  final IconData icon;
  final bool isFilledIndicator;
  final CalendarEventPalette palette;
  final Color textColor;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        ExcludeSemantics(
          child: Container(
            width: 14,
            height: 8,
            decoration: BoxDecoration(
              color: isFilledIndicator
                  ? palette.badgeBackground
                  : palette.pillBackground,
              borderRadius: BorderRadius.circular(4),
              border: isFilledIndicator
                  ? null
                  : Border.all(color: palette.badgeBackground, width: 1.5),
            ),
          ),
        ),
        const SizedBox(width: 6),
        ExcludeSemantics(
          child: Icon(icon, size: 15, color: palette.iconColor),
        ),
        const SizedBox(width: 4),
        Text(
          label,
          style: theme.textTheme.bodySmall?.copyWith(
            color: textColor,
            fontWeight: FontWeight.w500,
          ),
        ),
      ],
    );
  }
}

class _CalendarErrorCard extends StatelessWidget {
  const _CalendarErrorCard({
    required this.message,
    required this.retryLabel,
    required this.onRetry,
  });

  final String message;
  final String retryLabel;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Semantics(
      liveRegion: true,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: colorScheme.errorContainer.withValues(alpha: 0.6),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(
            color: colorScheme.error.withValues(alpha: 0.35),
          ),
        ),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  ExcludeSemantics(
                    child: Icon(
                      Icons.cloud_off_rounded,
                      size: 20,
                      color: colorScheme.onErrorContainer,
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      message,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: colorScheme.onErrorContainer,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Align(
                alignment: Alignment.centerRight,
                child: OutlinedButton.icon(
                  onPressed: onRetry,
                  icon: const Icon(Icons.refresh_rounded, size: 16),
                  label: Text(retryLabel),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: colorScheme.onErrorContainer,
                    minimumSize: const Size(0, 44),
                    side: BorderSide(
                      color: colorScheme.onErrorContainer.withValues(
                        alpha: 0.4,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

import 'package:intl/intl.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';

/// Month navigation toolbar mirroring FullCalendar's
/// `headerToolbar: { left: 'prev,next today', center: 'title', right: '' }`.
class CalendarToolbar extends StatelessWidget {
  const CalendarToolbar({
    super.key,
    required this.focusedYear,
    required this.focusedMonth,
    required this.isViewingCurrentMonth,
    required this.onPreviousMonth,
    required this.onNextMonth,
    required this.onToday,
  });

  final int focusedYear;
  final int focusedMonth;
  final bool isViewingCurrentMonth;
  final VoidCallback onPreviousMonth;
  final VoidCallback onNextMonth;
  final VoidCallback onToday;

  String _formatMonthTitle(String locale) {
    final safeLocale = DateFormat.localeExists(locale) ? locale : 'en';
    final raw = DateFormat.yMMMM(
      safeLocale,
    ).format(DateTime(focusedYear, focusedMonth, 1));
    if (raw.isEmpty) return raw;
    return raw[0].toUpperCase() + raw.substring(1);
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final locale = Localizations.localeOf(context).languageCode;
    final monthTitle = _formatMonthTitle(locale);
    final textScale = MediaQuery.textScalerOf(context).scale(1);

    final navControls = Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        IconButton(
          onPressed: onPreviousMonth,
          tooltip: l10n.calendarPreviousMonth,
          icon: const Icon(Icons.chevron_left_rounded),
          style: IconButton.styleFrom(
            minimumSize: const Size(48, 48),
            side: BorderSide(color: colorScheme.outlineVariant),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(8),
            ),
          ),
        ),
        const SizedBox(width: 6),
        IconButton(
          onPressed: onNextMonth,
          tooltip: l10n.calendarNextMonth,
          icon: const Icon(Icons.chevron_right_rounded),
          style: IconButton.styleFrom(
            minimumSize: const Size(48, 48),
            side: BorderSide(color: colorScheme.outlineVariant),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(8),
            ),
          ),
        ),
      ],
    );

    final todayButton = OutlinedButton(
      onPressed: isViewingCurrentMonth ? null : onToday,
      style: OutlinedButton.styleFrom(
        minimumSize: const Size(48, 48),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      ),
      child: Text(l10n.calendarToday),
    );

    final titleWidget = Semantics(
      header: true,
      liveRegion: true,
      child: Text(
        monthTitle,
        textAlign: TextAlign.center,
        maxLines: 2,
        overflow: TextOverflow.ellipsis,
        style: theme.textTheme.titleMedium?.copyWith(
          fontWeight: FontWeight.w700,
        ),
      ),
    );

    return LayoutBuilder(
      builder: (context, constraints) {
        final useStackedLayout =
            constraints.maxWidth < 360 || textScale >= 1.5;

        if (useStackedLayout) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              titleWidget,
              const SizedBox(height: 10),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                alignment: WrapAlignment.spaceBetween,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [navControls, todayButton],
              ),
            ],
          );
        }

        return Row(
          children: [
            navControls,
            const SizedBox(width: 8),
            Expanded(child: titleWidget),
            const SizedBox(width: 8),
            todayButton,
          ],
        );
      },
    );
  }
}

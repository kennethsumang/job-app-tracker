import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/theme/dashboard_colors.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Highlighted card displaying the user's next scheduled interview.
///
/// Date and time are formatted in [deviceTimezone] and localized using the
/// active app locale. Mirrors `UpcomingInterviewCard.tsx` with WCAG 2.1 AA
/// contrast colors.
class UpcomingInterviewCard extends StatelessWidget {
  const UpcomingInterviewCard({
    super.key,
    required this.interview,
    required this.application,
    required this.deviceTimezone,
    required this.palette,
    this.onTap,
  });

  final JobApplicationInterview interview;
  final JobApplication application;
  final String deviceTimezone;
  final DashboardTilePalette palette;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final locale = Localizations.localeOf(context).languageCode;
    final textScale = MediaQuery.textScalerOf(context).scale(1);

    final scheduledAt = interview.scheduledAt;
    final dateLabel = scheduledAt != null
        ? DateFormatter.formatShortWeekdayDateInTimezone(
            scheduledAt,
            deviceTimezone,
            locale: locale,
          )
        : null;
    final timeLabel = scheduledAt != null
        ? DateFormatter.formatTimeInTimezone(
            scheduledAt,
            deviceTimezone,
            locale: locale,
          )
        : null;

    final typeLabel = interview.type.localizedLabel(l10n);
    final heading = dateLabel != null
        ? '${l10n.dashboardUpcomingInterviewHeading} — $dateLabel'
        : l10n.dashboardUpcomingInterviewHeading;
    final title = l10n.dashboardUpcomingInterviewPositionAtCompany(
      application.positionTitle,
      application.companyName,
    );
    final detail = timeLabel != null
        ? l10n.dashboardUpcomingInterviewTypeAndTime(typeLabel, timeLabel)
        : typeLabel;

    final baseAriaLabel = l10n.dashboardUpcomingInterviewAriaLabel(
      typeLabel,
      application.companyName,
    );
    final semanticLabel = dateLabel != null && timeLabel != null
        ? '$baseAriaLabel, $dateLabel, $timeLabel'
        : baseAriaLabel;

    return Semantics(
      container: true,
      button: true,
      enabled: onTap != null,
      label: semanticLabel,
      excludeSemantics: true,
      child: Material(
        color: palette.background,
        borderRadius: BorderRadius.circular(12),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                ExcludeSemantics(
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: palette.iconBackground,
                      shape: BoxShape.circle,
                    ),
                    child: SizedBox(
                      width: 44,
                      height: 44,
                      child: Icon(
                        Icons.event_rounded,
                        color: palette.foreground,
                        size: 24,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        heading,
                        style: theme.textTheme.labelMedium?.copyWith(
                          color: palette.secondaryForeground,
                          fontWeight: FontWeight.w600,
                          letterSpacing: 0.2,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        title,
                        maxLines: textScale >= 1.5 ? 2 : 1,
                        overflow: TextOverflow.ellipsis,
                        style: theme.textTheme.titleSmall?.copyWith(
                          color: palette.foreground,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        detail,
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: palette.secondaryForeground,
                        ),
                      ),
                    ],
                  ),
                ),
                if (onTap != null) ...[
                  const SizedBox(width: 8),
                  ExcludeSemantics(
                    child: Icon(
                      Icons.chevron_right_rounded,
                      color: palette.secondaryForeground,
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}

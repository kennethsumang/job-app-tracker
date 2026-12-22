import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/theme/status_colors.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';

/// High-contrast semantic pill displaying an [ApplicationStatus].
class StatusChip extends StatelessWidget {
  const StatusChip({super.key, required this.status});

  final ApplicationStatus status;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final statusColors =
        theme.extension<AppStatusColors>() ??
        (theme.brightness == Brightness.dark
            ? AppStatusColors.dark
            : AppStatusColors.light);

    final palette = switch (status) {
      ApplicationStatus.draft => statusColors.neutral,
      ApplicationStatus.applied ||
      ApplicationStatus.screening => statusColors.info,
      ApplicationStatus.interview ||
      ApplicationStatus.technicalInterview => statusColors.primary,
      ApplicationStatus.finalInterview => statusColors.secondary,
      ApplicationStatus.offer ||
      ApplicationStatus.accepted => statusColors.success,
      ApplicationStatus.rejected => statusColors.error,
      ApplicationStatus.withdrawn => statusColors.warning,
    };

    return DecoratedBox(
      decoration: BoxDecoration(
        color: palette.background,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: palette.border),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
        child: Text(
          status.localizedLabel(context.l10n),
          style: theme.textTheme.labelSmall?.copyWith(
            color: palette.foreground,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }
}

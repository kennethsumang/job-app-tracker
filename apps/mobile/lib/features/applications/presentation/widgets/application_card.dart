import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/presentation/widgets/status_chip.dart';

/// Summary card for a single job application mirroring
/// `apps/web/src/features/app/features/applications/components/ApplicationCard.tsx`.
///
/// Uses intrinsic height (no fixed card height) so OS font scaling works
/// cleanly without clipping, and enforces `>= 48x48dp` interactive targets on
/// all footer actions.
class ApplicationCard extends StatelessWidget {
  const ApplicationCard({
    super.key,
    required this.application,
    required this.onView,
    required this.onEdit,
    required this.onDelete,
    required this.onRestore,
    required this.onPermanentDelete,
    this.isBusy = false,
  });

  final JobApplication application;
  final VoidCallback onView;
  final VoidCallback onEdit;
  final VoidCallback onDelete;
  final VoidCallback onRestore;
  final VoidCallback onPermanentDelete;
  final bool isBusy;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final locale = Localizations.localeOf(context).languageCode;
    final isDeleted = application.isDeleted;

    final dateLabel = isDeleted && application.deletedAt != null
        ? l10n.applicationCardDeletedOn(
            DateFormatter.formatMediumDate(
              application.deletedAt!,
              locale: locale,
            ),
          )
        : application.appliedAt != null
        ? l10n.applicationCardAppliedOn(
            DateFormatter.formatMediumDate(
              application.appliedAt!,
              locale: locale,
            ),
          )
        : l10n.applicationCardCreatedOn(
            DateFormatter.formatMediumDate(
              application.createdAt,
              locale: locale,
            ),
          );

    return Opacity(
      opacity: isDeleted ? 0.7 : 1.0,
      child: Card(
        margin: EdgeInsets.zero,
        clipBehavior: Clip.antiAlias,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(8),
          side: BorderSide(color: colorScheme.outlineVariant),
        ),
        color: colorScheme.surface,
        child: Semantics(
          button: true,
          label: l10n.applicationCardView(application.companyName),
          child: InkWell(
            onTap: onView,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 8, 6),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Header: company/position alongside status pill.
                  Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                application.companyName,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: theme.textTheme.titleMedium?.copyWith(
                                  fontWeight: FontWeight.w700,
                                  color: isDeleted
                                      ? colorScheme.onSurfaceVariant
                                      : colorScheme.onSurface,
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                application.positionTitle,
                                maxLines: 2,
                                overflow: TextOverflow.ellipsis,
                                style: theme.textTheme.bodyMedium?.copyWith(
                                  color: colorScheme.onSurfaceVariant,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 12),
                        StatusChip(status: application.status),
                      ],
                    ),
                  ),

                  // Classification chips.
                  if (application.employmentType != null ||
                      application.workplaceType != null) ...[
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: [
                        if (application.employmentType != null)
                          _ClassificationChip(
                            label: application.employmentType!.localizedLabel(
                              l10n,
                            ),
                          ),
                        if (application.workplaceType != null)
                          _ClassificationChip(
                            label: application.workplaceType!.localizedLabel(
                              l10n,
                            ),
                          ),
                      ],
                    ),
                  ],

                  const SizedBox(height: 6),

                  // Footer: date metadata + 48dp accessible action buttons.
                  Row(
                    children: [
                      Icon(
                        Icons.calendar_today_outlined,
                        size: 14,
                        color: colorScheme.onSurfaceVariant,
                      ),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          dateLabel,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ),
                      if (isDeleted) ...[
                        IconButton(
                          tooltip: l10n.applicationCardRestore(
                            application.companyName,
                          ),
                          onPressed: isBusy ? null : onRestore,
                          color: colorScheme.primary,
                          icon: const Icon(Icons.restore_rounded, size: 20),
                        ),
                        IconButton(
                          tooltip: l10n.applicationCardPermanentDelete(
                            application.companyName,
                          ),
                          onPressed: isBusy ? null : onPermanentDelete,
                          color: colorScheme.error,
                          icon: const Icon(
                            Icons.delete_forever_outlined,
                            size: 20,
                          ),
                        ),
                      ] else ...[
                        IconButton(
                          tooltip: l10n.applicationCardEdit(
                            application.companyName,
                          ),
                          onPressed: isBusy ? null : onEdit,
                          icon: const Icon(Icons.edit_outlined, size: 20),
                        ),
                        IconButton(
                          tooltip: l10n.applicationCardDelete(
                            application.companyName,
                          ),
                          onPressed: isBusy ? null : onDelete,
                          color: colorScheme.error,
                          icon: const Icon(
                            Icons.delete_outline_rounded,
                            size: 20,
                          ),
                        ),
                      ],
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _ClassificationChip extends StatelessWidget {
  const _ClassificationChip({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return DecoratedBox(
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: theme.colorScheme.outlineVariant),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
        child: Text(
          label,
          style: theme.textTheme.labelSmall?.copyWith(
            color: theme.colorScheme.onSurfaceVariant,
          ),
        ),
      ),
    );
  }
}

import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/presentation/widgets/status_chip.dart';

/// Header card of the application detail screen: company initial, company name,
/// position title, and status/classification chips.
///
/// Mirrors `ApplicationDetailHeader.tsx` in the React web application.
class ApplicationDetailHeaderCard extends StatelessWidget {
  const ApplicationDetailHeaderCard({super.key, required this.application});

  final JobApplication application;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    final trimmedCompany = application.companyName.trim();
    final initial = trimmedCompany.isNotEmpty
        ? trimmedCompany.characters.first.toUpperCase()
        : '?';

    return Card(
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: colorScheme.outlineVariant),
      ),
      color: colorScheme.surface,
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ExcludeSemantics(
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: colorScheme.primaryContainer.withValues(
                        alpha: 0.6,
                      ),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: SizedBox(
                      width: 52,
                      height: 52,
                      child: Center(
                        child: Text(
                          initial,
                          style: theme.textTheme.headlineSmall?.copyWith(
                            fontWeight: FontWeight.w700,
                            color: colorScheme.primary,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Semantics(
                        header: true,
                        child: Text(
                          application.companyName,
                          style: theme.textTheme.headlineSmall?.copyWith(
                            fontWeight: FontWeight.w700,
                            color: colorScheme.onSurface,
                          ),
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        application.positionTitle,
                        style: theme.textTheme.bodyLarge?.copyWith(
                          color: colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                StatusChip(status: application.status),
                if (application.employmentType != null)
                  _OutlinedClassificationChip(
                    label: application.employmentType!.localizedLabel(l10n),
                  ),
                if (application.workplaceType != null)
                  _OutlinedClassificationChip(
                    label: application.workplaceType!.localizedLabel(l10n),
                  ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _OutlinedClassificationChip extends StatelessWidget {
  const _OutlinedClassificationChip({required this.label});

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
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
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

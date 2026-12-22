import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/presentation/widgets/status_chip.dart';

/// Lightweight placeholder destination for `/app/applications/:id` until the
/// dedicated Application Detail feature phase is implemented.
class ApplicationDetailPlaceholderScreen extends StatelessWidget {
  const ApplicationDetailPlaceholderScreen({
    super.key,
    required this.applicationId,
    this.application,
  });

  final String applicationId;
  final JobApplication? application;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              TextButton.icon(
                onPressed: () => context.pop(),
                icon: const Icon(Icons.arrow_back_rounded),
                label: Text(l10n.applicationDetailBack),
              ),
              const SizedBox(height: 16),
              if (application != null) ...[
                Text(
                  application!.companyName,
                  style: theme.textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  application!.positionTitle,
                  style: theme.textTheme.titleMedium?.copyWith(
                    color: colorScheme.onSurfaceVariant,
                  ),
                ),
                const SizedBox(height: 12),
                StatusChip(status: application!.status),
                const SizedBox(height: 24),
              ] else ...[
                Text(
                  l10n.applicationDetailTitle,
                  style: theme.textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 16),
              ],
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Row(
                    children: [
                      Icon(
                        Icons.info_outline_rounded,
                        color: colorScheme.primary,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          l10n.applicationDetailComingSoon,
                          style: theme.textTheme.bodyMedium?.copyWith(
                            color: colorScheme.onSurfaceVariant,
                          ),
                        ),
                      ),
                    ],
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

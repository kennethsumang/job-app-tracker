import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Interviews section of the application detail screen: header with Add button,
/// loading/error/empty states, and timezone-aware interview cards.
///
/// Mirrors `InterviewsSection.tsx` in the React web application.
class InterviewsSection extends StatelessWidget {
  const InterviewsSection({
    super.key,
    required this.interviews,
    required this.isLoading,
    required this.error,
    required this.canEdit,
    required this.deviceTimezone,
    required this.pendingInterviewIds,
    required this.onAdd,
    required this.onEdit,
    required this.onDelete,
    required this.onRetry,
  });

  final List<JobApplicationInterview> interviews;
  final bool isLoading;
  final Object? error;
  final bool canEdit;
  final String deviceTimezone;
  final Set<String> pendingInterviewIds;
  final VoidCallback onAdd;
  final ValueChanged<JobApplicationInterview> onEdit;
  final ValueChanged<JobApplicationInterview> onDelete;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        // Section header
        Row(
          children: [
            ExcludeSemantics(
              child: Icon(
                Icons.event_note_outlined,
                size: 20,
                color: colorScheme.onSurfaceVariant,
              ),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: Semantics(
                header: true,
                child: Text(
                  l10n.interviewsTitle,
                  style: theme.textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ),
            if (canEdit)
              TextButton.icon(
                onPressed: onAdd,
                icon: const Icon(Icons.add_rounded, size: 18),
                label: Text(l10n.interviewsAdd),
              ),
          ],
        ),
        const SizedBox(height: 8),

        // Body states
        if (isLoading && interviews.isEmpty)
          Semantics(
            label: l10n.interviewsLoading,
            child: const Padding(
              padding: EdgeInsets.symmetric(vertical: 24),
              child: Center(
                child: SizedBox(
                  width: 24,
                  height: 24,
                  child: CircularProgressIndicator(strokeWidth: 2.5),
                ),
              ),
            ),
          )
        else if (error != null && interviews.isEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 16),
            child: Column(
              children: [
                Text(
                  l10n.interviewsLoadError,
                  textAlign: TextAlign.center,
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: colorScheme.error,
                  ),
                ),
                const SizedBox(height: 8),
                OutlinedButton(
                  onPressed: onRetry,
                  child: Text(l10n.applicationDetailRetry),
                ),
              ],
            ),
          )
        else if (interviews.isEmpty)
          DecoratedBox(
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: colorScheme.outlineVariant),
            ),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 28),
              child: Column(
                children: [
                  ExcludeSemantics(
                    child: Icon(
                      Icons.event_available_outlined,
                      size: 36,
                      color: colorScheme.onSurfaceVariant.withValues(
                        alpha: 0.6,
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    l10n.interviewsEmpty,
                    textAlign: TextAlign.center,
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: colorScheme.onSurfaceVariant,
                    ),
                  ),
                  if (canEdit) ...[
                    const SizedBox(height: 12),
                    OutlinedButton.icon(
                      onPressed: onAdd,
                      icon: const Icon(Icons.add_rounded, size: 16),
                      label: Text(l10n.interviewsAddInterview),
                    ),
                  ],
                ],
              ),
            ),
          )
        else
          Column(
            children: [
              for (var i = 0; i < interviews.length; i++) ...[
                _InterviewCard(
                  key: ValueKey(interviews[i].id),
                  interview: interviews[i],
                  canEdit: canEdit,
                  deviceTimezone: deviceTimezone,
                  isPending: pendingInterviewIds.contains(interviews[i].id),
                  onEdit: () => onEdit(interviews[i]),
                  onDelete: () => onDelete(interviews[i]),
                ),
                if (i < interviews.length - 1) const SizedBox(height: 8),
              ],
            ],
          ),
      ],
    );
  }
}

class _InterviewCard extends StatelessWidget {
  const _InterviewCard({
    super.key,
    required this.interview,
    required this.canEdit,
    required this.deviceTimezone,
    required this.isPending,
    required this.onEdit,
    required this.onDelete,
  });

  final JobApplicationInterview interview;
  final bool canEdit;
  final String deviceTimezone;
  final bool isPending;
  final VoidCallback onEdit;
  final VoidCallback onDelete;

  IconData _iconForType(InterviewType type) {
    return switch (type) {
      InterviewType.screening => Icons.search_outlined,
      InterviewType.phone => Icons.phone_outlined,
      InterviewType.technical => Icons.code_outlined,
      InterviewType.finalRound => Icons.star_border_rounded,
      InterviewType.hr => Icons.people_outline_rounded,
      InterviewType.other => Icons.event_outlined,
    };
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final locale = Localizations.localeOf(context).languageCode;

    final typeLabel = interview.type.localizedLabel(l10n);
    final interviewTimezone = interview.timezone ?? deviceTimezone;

    final scheduledAt = interview.scheduledAt;
    final localLabel = scheduledAt != null
        ? DateFormatter.tryFormatDateTimeInTimezone(
            scheduledAt,
            interviewTimezone,
            locale: locale,
          )
        : null;
    final deviceLabel = scheduledAt != null
        ? DateFormatter.tryFormatDateTimeInTimezone(
            scheduledAt,
            deviceTimezone,
            locale: locale,
          )
        : null;

    final showBothTimezones =
        localLabel != null && deviceLabel != null && localLabel != deviceLabel;

    return Card(
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: colorScheme.outlineVariant),
      ),
      color: colorScheme.surface,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 12, 8, 12),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            ExcludeSemantics(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: colorScheme.secondaryContainer.withValues(alpha: 0.6),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: SizedBox(
                  width: 40,
                  height: 40,
                  child: Icon(
                    _iconForType(interview.type),
                    size: 20,
                    color: colorScheme.secondary,
                  ),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Wrap(
                    spacing: 6,
                    runSpacing: 2,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      Text(
                        typeLabel,
                        style: theme.textTheme.titleSmall?.copyWith(
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      Text(
                        l10n.interviewsCardCaption,
                        style: theme.textTheme.bodySmall?.copyWith(
                          color: colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ],
                  ),
                  if (scheduledAt != null) ...[
                    const SizedBox(height: 4),
                    if (showBothTimezones) ...[
                      _ScheduleLine(
                        text: l10n.interviewsScheduledAt(
                          localLabel,
                          interviewTimezone,
                        ),
                      ),
                      const SizedBox(height: 2),
                      _ScheduleLine(
                        text: l10n.interviewsScheduledAt(
                          deviceLabel,
                          deviceTimezone,
                        ),
                      ),
                    ] else if (deviceLabel != null)
                      _ScheduleLine(
                        text: l10n.interviewsScheduledAt(
                          deviceLabel,
                          deviceTimezone,
                        ),
                      )
                    else if (localLabel != null)
                      _ScheduleLine(
                        text: l10n.interviewsScheduledAt(
                          localLabel,
                          interviewTimezone,
                        ),
                      ),
                  ],
                  if (interview.location != null &&
                      interview.location!.trim().isNotEmpty) ...[
                    const SizedBox(height: 4),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        ExcludeSemantics(
                          child: Padding(
                            padding: const EdgeInsets.only(top: 2),
                            child: Icon(
                              Icons.location_on_outlined,
                              size: 14,
                              color: colorScheme.onSurfaceVariant,
                            ),
                          ),
                        ),
                        const SizedBox(width: 4),
                        Expanded(
                          child: Text(
                            interview.location!.trim(),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                            style: theme.textTheme.bodySmall?.copyWith(
                              color: colorScheme.onSurfaceVariant,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                  if (interview.notes != null &&
                      interview.notes!.trim().isNotEmpty) ...[
                    const SizedBox(height: 6),
                    Text(
                      interview.notes!.trim(),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ],
              ),
            ),
            if (canEdit)
              Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  IconButton(
                    tooltip: l10n.interviewsEditLabel(typeLabel),
                    onPressed: isPending ? null : onEdit,
                    icon: const Icon(Icons.edit_outlined, size: 18),
                  ),
                  IconButton(
                    tooltip: l10n.interviewsDeleteLabel(typeLabel),
                    onPressed: isPending ? null : onDelete,
                    color: colorScheme.error,
                    icon: const Icon(Icons.delete_outline_rounded, size: 18),
                  ),
                ],
              ),
          ],
        ),
      ),
    );
  }
}

class _ScheduleLine extends StatelessWidget {
  const _ScheduleLine({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ExcludeSemantics(
          child: Padding(
            padding: const EdgeInsets.only(top: 2),
            child: Icon(
              Icons.schedule_outlined,
              size: 14,
              color: colorScheme.onSurfaceVariant,
            ),
          ),
        ),
        const SizedBox(width: 4),
        Expanded(
          child: Text(
            text,
            style: theme.textTheme.bodySmall?.copyWith(
              color: colorScheme.onSurfaceVariant,
            ),
          ),
        ),
      ],
    );
  }
}

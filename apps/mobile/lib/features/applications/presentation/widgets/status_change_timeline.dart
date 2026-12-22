import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/features/applications/data/models/status_changelog.dart';
import 'package:mobile/features/applications/presentation/widgets/status_chip.dart';

/// Expandable status history timeline for a job application, mirroring
/// `StatusChangeTimeline.tsx` in the React web application.
class StatusChangeTimeline extends StatefulWidget {
  const StatusChangeTimeline({
    super.key,
    required this.changelogs,
    required this.isLoading,
    required this.error,
    required this.deviceTimezone,
    required this.onRetry,
  });

  final List<StatusChangelog> changelogs;
  final bool isLoading;
  final Object? error;
  final String deviceTimezone;
  final VoidCallback onRetry;

  @override
  State<StatusChangeTimeline> createState() => _StatusChangeTimelineState();
}

class _StatusChangeTimelineState extends State<StatusChangeTimeline> {
  bool _expanded = false;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Semantics(
          button: true,
          expanded: _expanded,
          child: InkWell(
            onTap: () => setState(() => _expanded = !_expanded),
            borderRadius: BorderRadius.circular(8),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 48),
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 8),
                child: Row(
                  children: [
                    ExcludeSemantics(
                      child: Icon(
                        Icons.swap_horiz_rounded,
                        size: 20,
                        color: colorScheme.onSurfaceVariant,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Semantics(
                        header: true,
                        child: Text(
                          l10n.statusHistoryTitle,
                          style: theme.textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                    ExcludeSemantics(
                      child: Icon(
                        _expanded
                            ? Icons.keyboard_arrow_up_rounded
                            : Icons.keyboard_arrow_down_rounded,
                        color: colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
        AnimatedSize(
          duration: const Duration(milliseconds: 200),
          curve: Curves.easeInOut,
          alignment: Alignment.topCenter,
          child: _expanded
              ? Padding(
                  padding: const EdgeInsets.only(top: 8),
                  child: _buildBody(context),
                )
              : const SizedBox.shrink(),
        ),
      ],
    );
  }

  Widget _buildBody(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    if (widget.isLoading && widget.changelogs.isEmpty) {
      return Semantics(
        label: l10n.statusHistoryLoading,
        child: const Padding(
          padding: EdgeInsets.symmetric(vertical: 20),
          child: Center(
            child: SizedBox(
              width: 24,
              height: 24,
              child: CircularProgressIndicator(strokeWidth: 2.5),
            ),
          ),
        ),
      );
    }

    if (widget.error != null && widget.changelogs.isEmpty) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 16),
        child: Column(
          children: [
            Text(
              l10n.statusHistoryLoadError,
              textAlign: TextAlign.center,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: colorScheme.error,
              ),
            ),
            const SizedBox(height: 8),
            OutlinedButton(
              onPressed: widget.onRetry,
              child: Text(l10n.applicationDetailRetry),
            ),
          ],
        ),
      );
    }

    if (widget.changelogs.isEmpty) {
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 16),
        child: Text(
          l10n.statusHistoryEmpty,
          textAlign: TextAlign.center,
          style: theme.textTheme.bodyMedium?.copyWith(
            color: colorScheme.onSurfaceVariant,
          ),
        ),
      );
    }

    return Column(
      children: [
        for (var i = 0; i < widget.changelogs.length; i++)
          _StatusChangeTimelineItem(
            key: ValueKey(widget.changelogs[i].id),
            changelog: widget.changelogs[i],
            deviceTimezone: widget.deviceTimezone,
            isLast: i == widget.changelogs.length - 1,
          ),
      ],
    );
  }
}

class _StatusChangeTimelineItem extends StatelessWidget {
  const _StatusChangeTimelineItem({
    super.key,
    required this.changelog,
    required this.deviceTimezone,
    required this.isLast,
  });

  final StatusChangelog changelog;
  final String deviceTimezone;
  final bool isLast;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final locale = Localizations.localeOf(context).languageCode;

    final formattedDate = DateFormatter.formatDateInTimezone(
      changelog.createdAt,
      deviceTimezone,
      locale: locale,
    );

    final semanticSummary = l10n.statusHistoryTransitionSemantics(
      changelog.oldStatus.localizedLabel(l10n),
      changelog.newStatus.localizedLabel(l10n),
      formattedDate,
    );

    return Semantics(
      label: semanticSummary,
      excludeSemantics: true,
      child: IntrinsicHeight(
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SizedBox(
              width: 28,
              child: Column(
                children: [
                  DecoratedBox(
                    decoration: BoxDecoration(
                      color: colorScheme.secondaryContainer.withValues(
                        alpha: 0.7,
                      ),
                      shape: BoxShape.circle,
                    ),
                    child: SizedBox(
                      width: 28,
                      height: 28,
                      child: Icon(
                        Icons.swap_horiz_rounded,
                        size: 14,
                        color: colorScheme.secondary,
                      ),
                    ),
                  ),
                  if (!isLast)
                    Expanded(
                      child: Container(
                        width: 2,
                        margin: const EdgeInsets.only(top: 2),
                        constraints: const BoxConstraints(minHeight: 16),
                        color: colorScheme.outlineVariant,
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Padding(
                padding: EdgeInsets.only(top: 2, bottom: isLast ? 0 : 16),
                child: Wrap(
                  spacing: 8,
                  runSpacing: 6,
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        StatusChip(status: changelog.oldStatus),
                        Text(
                          '→',
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: colorScheme.onSurfaceVariant,
                          ),
                        ),
                        StatusChip(status: changelog.newStatus),
                      ],
                    ),
                    Text(
                      formattedDate,
                      style: theme.textTheme.bodySmall?.copyWith(
                        color: colorScheme.onSurfaceVariant,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

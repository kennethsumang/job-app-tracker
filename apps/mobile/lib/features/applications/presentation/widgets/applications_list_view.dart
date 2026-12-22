import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/applications/application/application_error_humanizer.dart';
import 'package:mobile/features/applications/application/applications_list_notifier.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/presentation/widgets/application_card.dart';

/// Threshold from the bottom of the scroll view that triggers fetching the
/// next page automatically.
const double _kScrollLoadThresholdPx = 320;

/// Paginated, virtualized list view supporting infinite scroll, pull-to-refresh,
/// SWR background refresh progress, and accessible error/empty/footer states.
class ApplicationsListView extends StatefulWidget {
  const ApplicationsListView({
    super.key,
    required this.state,
    required this.filters,
    required this.onRefresh,
    required this.onRetryInitial,
    required this.onLoadMore,
    required this.onClearFilters,
    required this.onView,
    required this.onEdit,
    required this.onDelete,
    required this.onRestore,
    required this.onPermanentDelete,
  });

  final ApplicationsListState state;
  final ApplicationFilters filters;
  final Future<void> Function() onRefresh;
  final VoidCallback onRetryInitial;
  final VoidCallback onLoadMore;
  final VoidCallback onClearFilters;
  final ValueChanged<JobApplication> onView;
  final ValueChanged<JobApplication> onEdit;
  final ValueChanged<JobApplication> onDelete;
  final ValueChanged<JobApplication> onRestore;
  final ValueChanged<JobApplication> onPermanentDelete;

  @override
  State<ApplicationsListView> createState() => _ApplicationsListViewState();
}

class _ApplicationsListViewState extends State<ApplicationsListView> {
  final ScrollController _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
  }

  @override
  void dispose() {
    _scrollController
      ..removeListener(_onScroll)
      ..dispose();
    super.dispose();
  }

  void _onScroll() {
    if (!_scrollController.hasClients) return;
    if (widget.state.loadMoreError != null) return;
    final position = _scrollController.position;
    if (position.maxScrollExtent - position.pixels <= _kScrollLoadThresholdPx) {
      widget.onLoadMore();
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final state = widget.state;

    if (state.isInitialLoading && state.items.isEmpty) {
      return _SkeletonList(label: l10n.applicationsLoading);
    }

    if (state.initialError != null && state.items.isEmpty) {
      return _CenteredMessageState(
        icon: Icons.cloud_off_rounded,
        iconColor: colorScheme.error,
        title: humanizeApplicationError(state.initialError!, l10n),
        actionLabel: l10n.applicationsRetry,
        onAction: widget.onRetryInitial,
      );
    }

    if (state.items.isEmpty) {
      return RefreshIndicator(
        onRefresh: widget.onRefresh,
        child: CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
            SliverPadding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 0),
              sliver: SliverToBoxAdapter(
                child: _ListHeading(
                  title: l10n.applicationsTitle,
                  countLabel: null,
                  isRefreshing: state.isRefreshing,
                ),
              ),
            ),
            SliverFillRemaining(
              hasScrollBody: false,
              child: _EmptyApplicationsView(
                filters: widget.filters,
                onClearFilters: widget.onClearFilters,
              ),
            ),
          ],
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: widget.onRefresh,
      child: CustomScrollView(
        controller: _scrollController,
        physics: const AlwaysScrollableScrollPhysics(),
        slivers: [
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 12),
            sliver: SliverToBoxAdapter(
              child: _ListHeading(
                title: l10n.applicationsTitle,
                countLabel: l10n.applicationsShowingCount(
                  state.items.length,
                  state.totalCount,
                ),
                isRefreshing: state.isRefreshing,
              ),
            ),
          ),
          SliverPadding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            sliver: SliverList.separated(
              itemCount: state.items.length,
              separatorBuilder: (_, _) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                final application = state.items[index];
                final isBusy = state.pendingItemIds.contains(application.id);
                return ApplicationCard(
                  key: ValueKey(application.id),
                  application: application,
                  isBusy: isBusy,
                  onView: () => widget.onView(application),
                  onEdit: () => widget.onEdit(application),
                  onDelete: () => widget.onDelete(application),
                  onRestore: () => widget.onRestore(application),
                  onPermanentDelete: () =>
                      widget.onPermanentDelete(application),
                );
              },
            ),
          ),
          SliverPadding(
            // Extra bottom clearance so the floating action button never
            // covers the last card's actions or footer controls.
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 96),
            sliver: SliverToBoxAdapter(
              child: _PaginationFooter(
                isLoadingMore: state.isLoadingMore,
                loadMoreError: state.loadMoreError,
                hasMore: state.hasMore,
                onLoadMore: widget.onLoadMore,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ListHeading extends StatelessWidget {
  const _ListHeading({
    required this.title,
    required this.countLabel,
    required this.isRefreshing,
  });

  final String title;
  final String? countLabel;
  final bool isRefreshing;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.baseline,
          textBaseline: TextBaseline.alphabetic,
          children: [
            Expanded(
              child: Semantics(
                header: true,
                child: Text(
                  title,
                  style: theme.textTheme.headlineSmall?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ),
            if (countLabel != null)
              Text(
                countLabel!,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
          ],
        ),
        if (isRefreshing) ...[
          const SizedBox(height: 8),
          const LinearProgressIndicator(minHeight: 2),
        ],
      ],
    );
  }
}

class _PaginationFooter extends StatelessWidget {
  const _PaginationFooter({
    required this.isLoadingMore,
    required this.loadMoreError,
    required this.hasMore,
    required this.onLoadMore,
  });

  final bool isLoadingMore;
  final Object? loadMoreError;
  final bool hasMore;
  final VoidCallback onLoadMore;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);

    if (isLoadingMore) {
      return Semantics(
        liveRegion: true,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 12),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const SizedBox(
                width: 18,
                height: 18,
                child: CircularProgressIndicator(strokeWidth: 2),
              ),
              const SizedBox(width: 12),
              Text(
                l10n.applicationsLoadingMore,
                style: theme.textTheme.bodySmall?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
            ],
          ),
        ),
      );
    }

    if (loadMoreError != null) {
      return Semantics(
        liveRegion: true,
        child: Column(
          children: [
            Text(
              l10n.applicationsLoadMoreError,
              textAlign: TextAlign.center,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: theme.colorScheme.error,
              ),
            ),
            const SizedBox(height: 8),
            OutlinedButton.icon(
              onPressed: onLoadMore,
              icon: const Icon(Icons.refresh_rounded, size: 18),
              label: Text(l10n.applicationsRetry),
            ),
          ],
        ),
      );
    }

    if (hasMore) {
      return Center(
        child: TextButton.icon(
          onPressed: onLoadMore,
          icon: const Icon(Icons.expand_more_rounded),
          label: Text(l10n.applicationsLoadMore),
        ),
      );
    }

    return const SizedBox.shrink();
  }
}

class _EmptyApplicationsView extends StatelessWidget {
  const _EmptyApplicationsView({
    required this.filters,
    required this.onClearFilters,
  });

  final ApplicationFilters filters;
  final VoidCallback onClearFilters;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final colorScheme = Theme.of(context).colorScheme;

    if (filters.showDeleted &&
        filters.normalizedSearch == null &&
        filters.statuses.isEmpty) {
      return _CenteredMessageState(
        icon: Icons.delete_sweep_outlined,
        iconColor: colorScheme.onSurfaceVariant.withValues(alpha: 0.6),
        title: l10n.applicationsEmptyDeleted,
      );
    }

    if (filters.hasAnyFilter) {
      return _CenteredMessageState(
        icon: Icons.filter_alt_off_outlined,
        iconColor: colorScheme.onSurfaceVariant.withValues(alpha: 0.6),
        title: l10n.applicationsEmptyFiltered,
        subtitle: l10n.applicationsEmptyFilteredHint,
        actionLabel: l10n.applicationsFiltersClearAll,
        onAction: onClearFilters,
      );
    }

    return _CenteredMessageState(
      icon: Icons.work_outline_rounded,
      iconColor: colorScheme.onSurfaceVariant.withValues(alpha: 0.6),
      title: l10n.applicationsEmpty,
      subtitle: l10n.applicationsEmptyHint,
    );
  }
}

class _CenteredMessageState extends StatelessWidget {
  const _CenteredMessageState({
    required this.icon,
    required this.iconColor,
    required this.title,
    this.subtitle,
    this.actionLabel,
    this.onAction,
  });

  final IconData icon;
  final Color iconColor;
  final String title;
  final String? subtitle;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 48),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 56, color: iconColor),
            const SizedBox(height: 16),
            Text(
              title,
              textAlign: TextAlign.center,
              style: theme.textTheme.titleMedium?.copyWith(
                color: theme.colorScheme.onSurface,
                fontWeight: FontWeight.w600,
              ),
            ),
            if (subtitle != null) ...[
              const SizedBox(height: 8),
              Text(
                subtitle!,
                textAlign: TextAlign.center,
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: theme.colorScheme.onSurfaceVariant,
                ),
              ),
            ],
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: 20),
              OutlinedButton(onPressed: onAction, child: Text(actionLabel!)),
            ],
          ],
        ),
      ),
    );
  }
}

class _SkeletonList extends StatelessWidget {
  const _SkeletonList({required this.label});

  final String label;

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final boxColor = colorScheme.surfaceContainerHighest.withValues(alpha: 0.7);
    return Semantics(
      label: label,
      excludeSemantics: true,
      child: ListView.separated(
        physics: const NeverScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        itemCount: 5,
        separatorBuilder: (_, _) => const SizedBox(height: 12),
        itemBuilder: (_, _) => DecoratedBox(
          decoration: BoxDecoration(
            color: colorScheme.surface,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: colorScheme.outlineVariant),
          ),
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Container(
                        height: 16,
                        decoration: BoxDecoration(
                          color: boxColor,
                          borderRadius: BorderRadius.circular(4),
                        ),
                      ),
                    ),
                    const SizedBox(width: 48),
                    Container(
                      width: 68,
                      height: 24,
                      decoration: BoxDecoration(
                        color: boxColor,
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                FractionallySizedBox(
                  widthFactor: 0.6,
                  child: Container(
                    height: 13,
                    decoration: BoxDecoration(
                      color: boxColor,
                      borderRadius: BorderRadius.circular(4),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                FractionallySizedBox(
                  widthFactor: 0.4,
                  child: Container(
                    height: 12,
                    decoration: BoxDecoration(
                      color: boxColor,
                      borderRadius: BorderRadius.circular(4),
                    ),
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

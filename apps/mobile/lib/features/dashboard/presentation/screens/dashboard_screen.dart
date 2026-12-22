import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/theme/dashboard_colors.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/application/application_error_humanizer.dart';
import 'package:mobile/features/applications/presentation/widgets/create_application_sheet.dart';
import 'package:mobile/features/dashboard/application/dashboard_notifier.dart';
import 'package:mobile/features/dashboard/data/dashboard_constants.dart';
import 'package:mobile/features/dashboard/presentation/widgets/dashboard_quick_action_tile.dart';
import 'package:mobile/features/dashboard/presentation/widgets/dashboard_summary_card.dart';
import 'package:mobile/features/dashboard/presentation/widgets/upcoming_interview_card.dart';

/// Authenticated landing Dashboard screen (`/app`), mirroring
/// `apps/web/src/features/app/features/dashboard/pages/DashboardPage.tsx`.
class DashboardScreen extends ConsumerStatefulWidget {
  const DashboardScreen({super.key});

  @override
  ConsumerState<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends ConsumerState<DashboardScreen> {
  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _handleRefresh() async {
    final error = await ref.read(dashboardProvider.notifier).refresh();
    if (error != null && mounted) {
      _showMessage(humanizeApplicationError(error, context.l10n));
    }
  }

  Future<void> _handleOpenCreateSheet() async {
    final l10n = context.l10n;
    final created = await CreateApplicationSheet.show(
      context,
      onSubmit: (payload) async {
        await ref.read(dashboardProvider.notifier).createApplication(payload);
      },
    );
    if (created == true && mounted) {
      _showMessage(l10n.dashboardMessageCreated);
    }
  }

  String _summarySemanticValue({
    required int? count,
    required bool isLoading,
    required Object? error,
    required String loadingLabel,
    required String unavailableLabel,
  }) {
    if (count != null) return '$count';
    if (isLoading) return loadingLabel;
    if (error != null) return unavailableLabel;
    return unavailableLabel;
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final dashboardColors =
        theme.extension<AppDashboardColors>() ?? AppDashboardColors.light;
    final disableAnimations = MediaQuery.disableAnimationsOf(context);
    final textScale = MediaQuery.textScalerOf(context).scale(1);

    final state = ref.watch(dashboardProvider);
    final deviceTimezone = ref.watch(deviceTimezoneProvider);

    const allApplicationsPath = '${AppRoutes.applications}?statuses=';
    const inProgressPath =
        '${AppRoutes.applications}?statuses=$kInProgressStatusesQueryParam';

    final totalValue = _summarySemanticValue(
      count: state.totalCount,
      isLoading: state.isLoadingTotal,
      error: state.totalError,
      loadingLabel: l10n.dashboardSummaryLoading,
      unavailableLabel: l10n.dashboardSummaryUnavailable,
    );
    final inProgressValue = _summarySemanticValue(
      count: state.inProgressCount,
      isLoading: state.isLoadingInProgress,
      error: state.inProgressError,
      loadingLabel: l10n.dashboardSummaryLoading,
      unavailableLabel: l10n.dashboardSummaryUnavailable,
    );

    final totalCard = DashboardSummaryCard(
      icon: Icons.work_outline_rounded,
      label: l10n.dashboardSummaryApplications,
      count: state.totalCount,
      isLoading: state.isLoadingTotal,
      palette: dashboardColors.totalApplications,
      semanticLabel: '${l10n.dashboardSummaryApplications}: $totalValue',
      onTap: () => context.go(allApplicationsPath),
    );

    final inProgressCard = DashboardSummaryCard(
      icon: Icons.trending_up_rounded,
      label: l10n.dashboardSummaryInProgress,
      count: state.inProgressCount,
      isLoading: state.isLoadingInProgress,
      palette: dashboardColors.inProgress,
      semanticLabel: '${l10n.dashboardSummaryInProgress}: $inProgressValue',
      onTap: () => context.go(inProgressPath),
    );

    return Scaffold(
      body: RefreshIndicator(
        onRefresh: _handleRefresh,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 800),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // Greeting header
                  Semantics(
                    header: true,
                    child: Text(
                      l10n.dashboardGreetingTitle,
                      style: theme.textTheme.headlineSmall?.copyWith(
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    l10n.dashboardGreetingSubtitle,
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: colorScheme.onSurfaceVariant,
                    ),
                  ),
                  if (state.isRefreshing && !disableAnimations) ...[
                    const SizedBox(height: 10),
                    const LinearProgressIndicator(minHeight: 2),
                  ] else
                    const SizedBox(height: 20),
                  if (state.isRefreshing && !disableAnimations)
                    const SizedBox(height: 12),

                  // Summary metric cards
                  Semantics(
                    container: true,
                    explicitChildNodes: true,
                    label: l10n.dashboardSummaryAriaLabel,
                    child: LayoutBuilder(
                      builder: (context, constraints) {
                        final shouldStack =
                            constraints.maxWidth < 360 && textScale >= 1.8;
                        if (shouldStack) {
                          return Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              totalCard,
                              const SizedBox(height: 12),
                              inProgressCard,
                            ],
                          );
                        }
                        return IntrinsicHeight(
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              Expanded(child: totalCard),
                              const SizedBox(width: 12),
                              Expanded(child: inProgressCard),
                            ],
                          ),
                        );
                      },
                    ),
                  ),

                  // Non-blocking inline offline / error retry card (only shown
                  // when summary counts failed with no cached values).
                  if (state.hasCountsErrorWithoutData) ...[
                    const SizedBox(height: 12),
                    _DashboardErrorCard(
                      message: humanizeApplicationError(
                        state.countsError!,
                        l10n,
                      ),
                      retryLabel: l10n.applicationsRetry,
                      onRetry: () =>
                          ref.read(dashboardProvider.notifier).retryFailed(),
                    ),
                  ],

                  // Upcoming interview highlight card
                  if (state.hasUpcomingInterview) ...[
                    const SizedBox(height: 20),
                    Semantics(
                      container: true,
                      explicitChildNodes: true,
                      label: l10n.dashboardUpcomingInterviewSectionLabel,
                      child: UpcomingInterviewCard(
                        interview: state.upcomingInterview!,
                        application: state.upcomingApplication!,
                        deviceTimezone: deviceTimezone,
                        palette: dashboardColors.upcomingInterview,
                        onTap: () => context.push(
                          AppRoutes.applicationDetail(
                            state.upcomingInterview!.applicationId,
                          ),
                          extra: state.upcomingApplication,
                        ),
                      ),
                    ),
                  ],

                  // Quick actions
                  const SizedBox(height: 24),
                  Semantics(
                    header: true,
                    child: Text(
                      l10n.dashboardQuickActionsTitle,
                      style: theme.textTheme.titleMedium?.copyWith(
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  DashboardQuickActionTile(
                    icon: Icons.add_rounded,
                    title: l10n.dashboardQuickActionAddTitle,
                    subtitle: l10n.dashboardQuickActionAddSubtitle,
                    onTap: _handleOpenCreateSheet,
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

class _DashboardErrorCard extends StatelessWidget {
  const _DashboardErrorCard({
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
                    minimumSize: const Size(0, 40),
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

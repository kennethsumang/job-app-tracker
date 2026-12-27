import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/theme/status_colors.dart';
import 'package:mobile/core/utils/safe_url_launcher.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/application/application_detail_notifier.dart';
import 'package:mobile/features/applications/application/application_error_humanizer.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/presentation/widgets/application_detail_header_card.dart';
import 'package:mobile/features/applications/presentation/widgets/application_detail_info_card.dart';
import 'package:mobile/features/applications/presentation/widgets/application_detail_notes_card.dart';
import 'package:mobile/features/applications/presentation/widgets/delete_application_dialog.dart';
import 'package:mobile/features/applications/presentation/widgets/edit_application_sheet.dart';
import 'package:mobile/features/applications/presentation/widgets/interview_form_sheet.dart';
import 'package:mobile/features/applications/presentation/widgets/interviews_section.dart';
import 'package:mobile/features/applications/presentation/widgets/status_change_dialog.dart';
import 'package:mobile/features/applications/presentation/widgets/status_change_timeline.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';
import 'package:mobile/features/settings/application/settings_notifier.dart';

/// Detail screen for a single job application (`/app/applications/:id`),
/// mirroring `ApplicationDetailPage.tsx` in the React web application.
class ApplicationDetailScreen extends ConsumerStatefulWidget {
  const ApplicationDetailScreen({
    super.key,
    required this.applicationId,
    this.initialApplication,
  });

  final String applicationId;
  final JobApplication? initialApplication;

  @override
  ConsumerState<ApplicationDetailScreen> createState() =>
      _ApplicationDetailScreenState();
}

class _ApplicationDetailScreenState
    extends ConsumerState<ApplicationDetailScreen> {
  @override
  void initState() {
    super.initState();
    final seed = widget.initialApplication;
    if (seed != null) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        ref
            .read(applicationDetailProvider(widget.applicationId).notifier)
            .seedInitialApplication(seed);
      });
    }
  }

  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  void _handleBack() {
    if (context.canPop()) {
      context.pop();
    } else {
      context.go(AppRoutes.applications);
    }
  }

  Future<void> _handleRefresh() async {
    final error = await ref
        .read(applicationDetailProvider(widget.applicationId).notifier)
        .refresh();
    if (error != null && mounted) {
      _showMessage(humanizeApplicationError(error, context.l10n));
    }
  }

  Future<void> _handleOpenWebsite(Uri uri) async {
    final l10n = context.l10n;
    final launcher = ref.read(externalUrlLauncherProvider);
    final opened = await launcher(uri);
    if (!opened && mounted) {
      _showMessage(l10n.applicationDetailWebsiteOpenError);
    }
  }

  Future<void> _handleEdit(JobApplication application) async {
    final l10n = context.l10n;
    final authState = ref.read(authNotifierProvider);
    final userSettings = ref.read(settingsProvider).settings;
    final defaultCurrency =
        userSettings?.defaultCurrency ??
        (authState is AuthAuthenticated
            ? authState.user.defaultCurrency
            : 'USD');
    final defaultSalaryPeriod =
        userSettings?.defaultSalaryPeriod ?? kDefaultSalaryPeriod;

    final updated = await EditApplicationSheet.show(
      context,
      existing: application,
      defaultCurrency: defaultCurrency,
      defaultSalaryPeriod: defaultSalaryPeriod,
      onSubmit: (payload) async {
        await ref
            .read(applicationDetailProvider(widget.applicationId).notifier)
            .updateApplication(payload);
      },
    );
    if (updated == true) {
      _showMessage(l10n.applicationMessageUpdated);
    }
  }

  Future<void> _handleStatusChange(JobApplication application) async {
    final l10n = context.l10n;
    final deviceTimezone = ref.read(deviceTimezoneProvider);

    final updated = await StatusChangeDialog.show(
      context,
      currentStatus: application.status,
      deviceTimezone: deviceTimezone,
      onSubmit: (payload) async {
        await ref
            .read(applicationDetailProvider(widget.applicationId).notifier)
            .updateStatus(payload);
      },
    );
    if (updated == true) {
      _showMessage(l10n.applicationMessageStatusUpdated);
    }
  }

  Future<void> _handleDelete(JobApplication application) async {
    final l10n = context.l10n;
    final confirmed = await DeleteApplicationDialog.show(
      context,
      companyName: application.companyName,
    );
    if (!confirmed || !mounted) return;

    try {
      await ref
          .read(applicationDetailProvider(widget.applicationId).notifier)
          .softDelete();
      if (!mounted) return;
      _handleBack();
    } catch (_) {
      _showMessage(l10n.applicationMessageDeleteFailed);
    }
  }

  Future<void> _handleRestore() async {
    final l10n = context.l10n;
    try {
      await ref
          .read(applicationDetailProvider(widget.applicationId).notifier)
          .restore();
      _showMessage(l10n.applicationMessageRestored);
    } catch (_) {
      _showMessage(l10n.applicationMessageRestoreFailed);
    }
  }

  Future<void> _handlePermanentDelete(JobApplication application) async {
    final l10n = context.l10n;
    final confirmed = await DeleteApplicationDialog.show(
      context,
      companyName: application.companyName,
      isPermanent: true,
    );
    if (!confirmed || !mounted) return;

    try {
      await ref
          .read(applicationDetailProvider(widget.applicationId).notifier)
          .permanentDelete();
      if (!mounted) return;
      _handleBack();
    } catch (_) {
      _showMessage(l10n.applicationMessagePermanentDeleteFailed);
    }
  }

  Future<void> _handleAddInterview() async {
    final l10n = context.l10n;
    final deviceTimezone = ref.read(deviceTimezoneProvider);

    final created = await InterviewFormSheet.show(
      context,
      deviceTimezone: deviceTimezone,
      onSubmit: (payload) async {
        await ref
            .read(applicationDetailProvider(widget.applicationId).notifier)
            .createInterview(payload);
      },
    );
    if (created == true) {
      _showMessage(l10n.applicationMessageInterviewCreated);
    }
  }

  Future<void> _handleEditInterview(JobApplicationInterview interview) async {
    final l10n = context.l10n;
    final deviceTimezone = ref.read(deviceTimezoneProvider);

    final updated = await InterviewFormSheet.show(
      context,
      deviceTimezone: deviceTimezone,
      existingInterview: interview,
      onSubmit: (payload) async {
        await ref
            .read(applicationDetailProvider(widget.applicationId).notifier)
            .updateInterview(
              interview.id,
              UpdateInterviewRequest(
                type: payload.type,
                scheduledAt: payload.scheduledAt,
                timezone: payload.timezone,
                location: payload.location,
                notes: payload.notes,
              ),
            );
      },
    );
    if (updated == true) {
      _showMessage(l10n.applicationMessageInterviewUpdated);
    }
  }

  Future<void> _handleDeleteInterview(JobApplicationInterview interview) async {
    final l10n = context.l10n;
    try {
      await ref
          .read(applicationDetailProvider(widget.applicationId).notifier)
          .deleteInterview(interview.id);
      _showMessage(l10n.applicationMessageInterviewDeleted);
    } catch (_) {
      _showMessage(l10n.applicationMessageInterviewDeleteFailed);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final state = ref.watch(applicationDetailProvider(widget.applicationId));
    final deviceTimezone = ref.watch(deviceTimezoneProvider);
    final application = state.application;

    return Scaffold(
      body: Column(
        children: [
          // Top bar matching React's ApplicationDetailPage header row
          Padding(
            padding: const EdgeInsets.fromLTRB(4, 8, 4, 4),
            child: Row(
              children: [
                IconButton(
                  tooltip: l10n.applicationDetailBack,
                  onPressed: _handleBack,
                  icon: const Icon(Icons.arrow_back_rounded),
                ),
                Expanded(
                  child: Text(
                    application?.companyName ?? l10n.applicationDetailTitle,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: theme.textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                if (application != null)
                  _TopBarActions(
                    isDeleted: application.isDeleted,
                    isRestoring: state.isRestoring,
                    isUpdatingStatus: state.isUpdatingStatus,
                    isDeleting: state.isDeleting,
                    onRestore: _handleRestore,
                    onPermanentDelete: () =>
                        _handlePermanentDelete(application),
                    onStatusChange: () => _handleStatusChange(application),
                    onEdit: () => _handleEdit(application),
                    onDelete: () => _handleDelete(application),
                  ),
              ],
            ),
          ),
          if (state.isRefreshing)
            const LinearProgressIndicator(minHeight: 2)
          else
            const SizedBox(height: 2),
          Expanded(
            child: _buildBody(
              context: context,
              state: state,
              deviceTimezone: deviceTimezone,
              colorScheme: colorScheme,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBody({
    required BuildContext context,
    required ApplicationDetailState state,
    required String deviceTimezone,
    required ColorScheme colorScheme,
  }) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final application = state.application;

    if (state.isLoadingApplication && application == null) {
      return Semantics(
        label: l10n.applicationDetailLoading,
        child: const Center(child: CircularProgressIndicator()),
      );
    }

    if (application == null) {
      final errorHint = state.applicationError != null
          ? humanizeApplicationError(state.applicationError!, l10n)
          : l10n.applicationDetailLoadErrorHint;

      return Center(
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 48),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ExcludeSemantics(
                child: Icon(
                  Icons.cloud_off_rounded,
                  size: 56,
                  color: colorScheme.error,
                ),
              ),
              const SizedBox(height: 16),
              Text(
                l10n.applicationDetailLoadError,
                textAlign: TextAlign.center,
                style: theme.textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                errorHint,
                textAlign: TextAlign.center,
                style: theme.textTheme.bodyMedium?.copyWith(
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
              const SizedBox(height: 20),
              OutlinedButton(
                onPressed: () => ref
                    .read(
                      applicationDetailProvider(widget.applicationId).notifier,
                    )
                    .retryAll(),
                child: Text(l10n.applicationDetailRetry),
              ),
            ],
          ),
        ),
      );
    }

    final statusColors =
        theme.extension<AppStatusColors>() ??
        (theme.brightness == Brightness.dark
            ? AppStatusColors.dark
            : AppStatusColors.light);

    return RefreshIndicator(
      onRefresh: _handleRefresh,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ApplicationDetailHeaderCard(application: application),
            const SizedBox(height: 12),
            ApplicationDetailInfoCard(
              application: application,
              deviceTimezone: deviceTimezone,
              onOpenWebsite: _handleOpenWebsite,
              preferredSalaryPeriod:
                  ref.watch(settingsProvider).settings?.defaultSalaryPeriod ??
                  kDefaultSalaryPeriod,
            ),
            if (application.notes != null &&
                application.notes!.trim().isNotEmpty) ...[
              const SizedBox(height: 12),
              ApplicationDetailNotesCard(notes: application.notes!),
            ],
            if (application.isDeleted) ...[
              const SizedBox(height: 12),
              Semantics(
                liveRegion: true,
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    color: statusColors.warning.background,
                    borderRadius: BorderRadius.circular(10),
                    border: Border.all(color: statusColors.warning.border),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 14,
                      vertical: 12,
                    ),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        ExcludeSemantics(
                          child: Icon(
                            Icons.warning_amber_rounded,
                            size: 20,
                            color: statusColors.warning.foreground,
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: Text(
                            l10n.applicationDetailDeletedBanner,
                            style: theme.textTheme.bodyMedium?.copyWith(
                              color: statusColors.warning.foreground,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
            const SizedBox(height: 16),
            InterviewsSection(
              interviews: state.interviews,
              isLoading: state.isLoadingInterviews,
              error: state.interviewsError,
              canEdit: !application.isDeleted,
              deviceTimezone: deviceTimezone,
              pendingInterviewIds: state.pendingInterviewIds,
              onAdd: _handleAddInterview,
              onEdit: _handleEditInterview,
              onDelete: _handleDeleteInterview,
              onRetry: () => ref
                  .read(
                    applicationDetailProvider(widget.applicationId).notifier,
                  )
                  .retryInterviews(),
            ),
            const SizedBox(height: 16),
            StatusChangeTimeline(
              changelogs: state.statusChangelogs,
              isLoading: state.isLoadingChangelogs,
              error: state.changelogsError,
              deviceTimezone: deviceTimezone,
              onRetry: () => ref
                  .read(
                    applicationDetailProvider(widget.applicationId).notifier,
                  )
                  .retryStatusChangelogs(),
            ),
          ],
        ),
      ),
    );
  }
}

class _TopBarActions extends StatelessWidget {
  const _TopBarActions({
    required this.isDeleted,
    required this.isRestoring,
    required this.isUpdatingStatus,
    required this.isDeleting,
    required this.onRestore,
    required this.onPermanentDelete,
    required this.onStatusChange,
    required this.onEdit,
    required this.onDelete,
  });

  final bool isDeleted;
  final bool isRestoring;
  final bool isUpdatingStatus;
  final bool isDeleting;
  final VoidCallback onRestore;
  final VoidCallback onPermanentDelete;
  final VoidCallback onStatusChange;
  final VoidCallback onEdit;
  final VoidCallback onDelete;

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final colorScheme = Theme.of(context).colorScheme;

    if (isDeleted) {
      return Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          IconButton(
            tooltip: l10n.applicationDetailRestore,
            color: colorScheme.primary,
            onPressed: isRestoring || isDeleting ? null : onRestore,
            icon: const Icon(Icons.restore_rounded),
          ),
          IconButton(
            tooltip: l10n.applicationDetailPermanentDelete,
            color: colorScheme.error,
            onPressed: isRestoring || isDeleting ? null : onPermanentDelete,
            icon: const Icon(Icons.delete_forever_outlined),
          ),
        ],
      );
    }

    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        IconButton(
          tooltip: l10n.applicationDetailChangeStatus,
          onPressed: isUpdatingStatus || isDeleting ? null : onStatusChange,
          icon: const Icon(Icons.published_with_changes_rounded),
        ),
        IconButton(
          tooltip: l10n.applicationDetailEdit,
          onPressed: isDeleting ? null : onEdit,
          icon: const Icon(Icons.edit_outlined),
        ),
        IconButton(
          tooltip: l10n.applicationDetailDelete,
          color: colorScheme.error,
          onPressed: isDeleting ? null : onDelete,
          icon: const Icon(Icons.delete_outline_rounded),
        ),
      ],
    );
  }
}

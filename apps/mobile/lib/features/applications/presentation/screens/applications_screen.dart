import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/features/applications/application/application_error_humanizer.dart';
import 'package:mobile/features/applications/application/application_filters_notifier.dart';
import 'package:mobile/features/applications/application/applications_list_notifier.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/presentation/widgets/application_filter_sheet.dart';
import 'package:mobile/features/applications/presentation/widgets/application_filters_bar.dart';
import 'package:mobile/features/applications/presentation/widgets/applications_list_view.dart';
import 'package:mobile/features/applications/presentation/widgets/create_application_sheet.dart';
import 'package:mobile/features/applications/presentation/widgets/delete_application_dialog.dart';
import 'package:mobile/features/applications/presentation/widgets/edit_application_sheet.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/settings/application/settings_notifier.dart';

/// Main job applications list screen mirroring
/// `apps/web/src/features/app/features/applications/pages/ApplicationsPage.tsx`.
class ApplicationsScreen extends ConsumerStatefulWidget {
  const ApplicationsScreen({super.key, this.statusesQueryParam});

  /// Optional comma-separated `?statuses=` param passed by Dashboard links.
  final String? statusesQueryParam;

  @override
  ConsumerState<ApplicationsScreen> createState() => _ApplicationsScreenState();
}

class _ApplicationsScreenState extends ConsumerState<ApplicationsScreen> {
  String? _lastConsumedStatusesParam;

  @override
  void initState() {
    super.initState();
    _consumeStatusesParamIfPresent();
  }

  @override
  void didUpdateWidget(covariant ApplicationsScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.statusesQueryParam != oldWidget.statusesQueryParam) {
      _consumeStatusesParamIfPresent();
    }
  }

  void _consumeStatusesParamIfPresent() {
    final param = widget.statusesQueryParam;
    if (param == null) {
      _lastConsumedStatusesParam = null;
      return;
    }
    if (param == _lastConsumedStatusesParam) return;
    _lastConsumedStatusesParam = param;

    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      final parsed = ApplicationStatus.parseQueryParam(param);
      ref
          .read(applicationFiltersProvider.notifier)
          .seedStatusesFromRoute(parsed);
      context.replace(AppRoutes.applications);
    });
  }

  void _showMessage(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _handleRefresh() async {
    final error = await ref.read(applicationsListProvider.notifier).refresh();
    if (error != null && mounted) {
      _showMessage(humanizeApplicationError(error, context.l10n));
    }
  }

  Future<void> _handleOpenFilters() async {
    final filters = ref.read(applicationFiltersProvider);
    final result = await ApplicationFilterSheet.show(
      context,
      initialFilters: filters,
    );
    if (result == null || !mounted) return;
    ref
        .read(applicationFiltersProvider.notifier)
        .applyDrawerFilters(
          statuses: result.statuses,
          showDeleted: result.showDeleted,
        );
  }

  Future<void> _handleCreate() async {
    final l10n = context.l10n;
    final created = await CreateApplicationSheet.show(
      context,
      onSubmit: (payload) async {
        await ref
            .read(applicationsListProvider.notifier)
            .createApplication(payload);
      },
    );
    if (created == true) {
      _showMessage(l10n.applicationMessageCreated);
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
            .read(applicationsListProvider.notifier)
            .updateApplication(application.id, payload);
      },
    );
    if (updated == true) {
      _showMessage(l10n.applicationMessageUpdated);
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
          .read(applicationsListProvider.notifier)
          .softDeleteApplication(application.id);
      _showMessage(l10n.applicationMessageDeleted);
    } catch (_) {
      _showMessage(l10n.applicationMessageDeleteFailed);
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
          .read(applicationsListProvider.notifier)
          .permanentDeleteApplication(application.id);
      _showMessage(l10n.applicationMessagePermanentDeleted);
    } catch (_) {
      _showMessage(l10n.applicationMessagePermanentDeleteFailed);
    }
  }

  Future<void> _handleRestore(JobApplication application) async {
    final l10n = context.l10n;
    try {
      await ref
          .read(applicationsListProvider.notifier)
          .restoreApplication(application.id);
      _showMessage(l10n.applicationMessageRestored);
    } catch (_) {
      _showMessage(l10n.applicationMessageRestoreFailed);
    }
  }

  void _handleView(JobApplication application) {
    context.push(
      AppRoutes.applicationDetail(application.id),
      extra: application,
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final filters = ref.watch(applicationFiltersProvider);
    final listState = ref.watch(applicationsListProvider);

    return Scaffold(
      body: Column(
        children: [
          ApplicationFiltersBar(
            filters: filters,
            onSearchChanged: ref
                .read(applicationFiltersProvider.notifier)
                .setSearch,
            onOpenFilters: _handleOpenFilters,
            onClearAll: ref.read(applicationFiltersProvider.notifier).clearAll,
          ),
          Expanded(
            child: ApplicationsListView(
              state: listState,
              filters: filters,
              onRefresh: _handleRefresh,
              onRetryInitial: () =>
                  ref.read(applicationsListProvider.notifier).retryInitial(),
              onLoadMore: () =>
                  ref.read(applicationsListProvider.notifier).loadNextPage(),
              onClearFilters: ref
                  .read(applicationFiltersProvider.notifier)
                  .clearAll,
              onView: _handleView,
              onEdit: _handleEdit,
              onDelete: _handleDelete,
              onRestore: _handleRestore,
              onPermanentDelete: _handlePermanentDelete,
            ),
          ),
        ],
      ),
      floatingActionButton: filters.showDeleted
          ? null
          : FloatingActionButton(
              tooltip: l10n.applicationsFabLabel,
              onPressed: _handleCreate,
              child: const Icon(Icons.add_rounded),
            ),
    );
  }
}

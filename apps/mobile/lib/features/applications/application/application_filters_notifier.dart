import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';

/// Holds active filters for the job applications list across tab switches.
///
/// Automatically resets whenever the authenticated user signs out or switches
/// accounts so filter terms never leak across sessions.
class ApplicationFiltersNotifier extends Notifier<ApplicationFilters> {
  @override
  ApplicationFilters build() {
    ref.watch(
      authNotifierProvider.select(
        (authState) =>
            authState is AuthAuthenticated ? authState.user.id : null,
      ),
    );
    return const ApplicationFilters();
  }

  /// Updates the search text (normalized by [ApplicationFilters.normalizedSearch]).
  void setSearch(String rawQuery) {
    final trimmed = rawQuery.trim();
    final nextSearch = trimmed.isEmpty
        ? null
        : (trimmed.length > kMaxSearchLength
              ? trimmed.substring(0, kMaxSearchLength)
              : trimmed);
    if (state.normalizedSearch == nextSearch) return;
    state = state.copyWith(search: nextSearch);
  }

  /// Applies the filter sheet draft values atomically.
  void applyDrawerFilters({
    required List<ApplicationStatus> statuses,
    required bool showDeleted,
  }) {
    final deduped = <ApplicationStatus>{...statuses}.toList(growable: false);
    state = state.copyWith(statuses: deduped, showDeleted: showDeleted);
  }

  /// Pre-seeds statuses from a `?statuses=` route query param (matching
  /// `ApplicationsPage.tsx` Dashboard link behavior).
  ///
  /// Passing an empty list clears the existing status filter.
  void seedStatusesFromRoute(List<ApplicationStatus> statuses) {
    state = ApplicationFilters(statuses: List.unmodifiable(statuses));
  }

  /// Clears search, statuses, and showDeleted filters.
  void clearAll() {
    if (!state.hasAnyFilter) return;
    state = const ApplicationFilters();
  }
}

final applicationFiltersProvider =
    NotifierProvider<ApplicationFiltersNotifier, ApplicationFilters>(
      ApplicationFiltersNotifier.new,
    );

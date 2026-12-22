import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/features/applications/application/application_filters_notifier.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';

/// Immutable UI state for the paginated job applications list.
class ApplicationsListState {
  const ApplicationsListState({
    this.items = const [],
    this.totalCount = 0,
    this.currentPage = 0,
    this.lastPageFetchedCount = 0,
    this.isInitialLoading = false,
    this.isRefreshing = false,
    this.isLoadingMore = false,
    this.initialError,
    this.loadMoreError,
    this.pendingItemIds = const {},
  });

  final List<JobApplication> items;
  final int totalCount;
  final int currentPage;
  final int lastPageFetchedCount;
  final bool isInitialLoading;
  final bool isRefreshing;
  final bool isLoadingMore;
  final Object? initialError;
  final Object? loadMoreError;
  final Set<String> pendingItemIds;

  /// True when another page may still be available on the server.
  ///
  /// Checking [lastPageFetchedCount] >= [kDefaultPageSize] prevents endless
  /// retry loops when concurrent deletions reduce available rows below
  /// [totalCount].
  bool get hasMore =>
      currentPage > 0 &&
      items.length < totalCount &&
      lastPageFetchedCount >= kDefaultPageSize;

  ApplicationsListState copyWith({
    List<JobApplication>? items,
    int? totalCount,
    int? currentPage,
    int? lastPageFetchedCount,
    bool? isInitialLoading,
    bool? isRefreshing,
    bool? isLoadingMore,
    Object? initialError,
    bool clearInitialError = false,
    Object? loadMoreError,
    bool clearLoadMoreError = false,
    Set<String>? pendingItemIds,
  }) {
    return ApplicationsListState(
      items: items ?? this.items,
      totalCount: totalCount ?? this.totalCount,
      currentPage: currentPage ?? this.currentPage,
      lastPageFetchedCount: lastPageFetchedCount ?? this.lastPageFetchedCount,
      isInitialLoading: isInitialLoading ?? this.isInitialLoading,
      isRefreshing: isRefreshing ?? this.isRefreshing,
      isLoadingMore: isLoadingMore ?? this.isLoadingMore,
      initialError: clearInitialError
          ? null
          : (initialError ?? this.initialError),
      loadMoreError: clearLoadMoreError
          ? null
          : (loadMoreError ?? this.loadMoreError),
      pendingItemIds: pendingItemIds ?? this.pendingItemIds,
    );
  }
}

/// Manages offset-backed infinite scroll pagination, ID deduplication,
/// request cancellation, SWR caching, auto-reconnect retry, and list CRUD
/// mutations for the authenticated user's job applications.
class ApplicationsListNotifier extends Notifier<ApplicationsListState> {
  CancelToken? _activeCancelToken;
  int _generation = 0;
  String? _userId;
  ApplicationFilters _filters = const ApplicationFilters();

  @override
  ApplicationsListState build() {
    final userId = ref.watch(
      authNotifierProvider.select(
        (authState) =>
            authState is AuthAuthenticated ? authState.user.id : null,
      ),
    );
    final filters = ref.watch(applicationFiltersProvider);

    _userId = userId;
    _filters = filters;
    _cancelInFlight();
    final generation = ++_generation;

    ref.onDispose(() {
      _generation++;
      _cancelInFlight();
    });

    if (userId == null) {
      return const ApplicationsListState();
    }

    // Automatically recover when connectivity returns after an offline error.
    ref.listen<ConnectivityStatus>(connectivityProvider, (previous, next) {
      if (previous == ConnectivityStatus.offline &&
          next != ConnectivityStatus.offline) {
        if (state.initialError != null) {
          unawaited(retryInitial());
        } else if (state.loadMoreError != null) {
          unawaited(loadNextPage());
        }
      }
    });

    final cache = ref.read(applicationsCacheProvider);
    final cached = cache.read(userId, filters);

    if (cached != null) {
      final isStale = cache.isEntryStale(cached);
      if (isStale) {
        unawaited(_fetchFirstPage(generation: generation, background: true));
      }
      return ApplicationsListState(
        items: cached.items,
        totalCount: cached.totalCount,
        currentPage: cached.loadedPage,
        lastPageFetchedCount: cached.lastPageFetchedCount,
        isRefreshing: isStale,
      );
    }

    unawaited(_fetchFirstPage(generation: generation, background: false));
    return const ApplicationsListState(isInitialLoading: true);
  }

  /// Retries loading page 1 after a fatal initial error.
  Future<void> retryInitial() async {
    if (_userId == null || state.isInitialLoading) return;
    _cancelInFlight();
    final generation = ++_generation;
    state = state.copyWith(isInitialLoading: true, clearInitialError: true);
    await _fetchFirstPage(generation: generation, background: false);
  }

  /// Reloads page 1 while keeping currently rendered items visible.
  ///
  /// Returns the error (if any) so pull-to-refresh callers can display a
  /// non-destructive SnackBar instead of wiping loaded data.
  Future<Object?> refresh() async {
    if (_userId == null) return null;
    _cancelInFlight();
    final generation = ++_generation;
    state = state.copyWith(
      isRefreshing: true,
      clearInitialError: true,
      clearLoadMoreError: true,
    );
    return _fetchFirstPage(generation: generation, background: true);
  }

  /// Fetches the next page and appends ID-deduplicated items.
  Future<void> loadNextPage() async {
    final userId = _userId;
    if (userId == null) return;
    if (!state.hasMore ||
        state.isInitialLoading ||
        state.isRefreshing ||
        state.isLoadingMore) {
      return;
    }

    final nextPage = state.currentPage + 1;
    final generation = _generation;
    final token = CancelToken();
    _activeCancelToken = token;

    state = state.copyWith(isLoadingMore: true, clearLoadMoreError: true);

    try {
      final response = await ref
          .read(applicationsRepositoryProvider)
          .listApplications(
            filters: _filters,
            page: nextPage,
            limit: kDefaultPageSize,
            cancelToken: token,
          );

      if (!_isActive(generation)) return;

      final merged = _mergeDeduplicated(state.items, response.data);

      ref
          .read(applicationsCacheProvider)
          .write(
            userId: userId,
            filters: _filters,
            items: merged,
            totalCount: response.count,
            loadedPage: nextPage,
            lastPageFetchedCount: response.data.length,
          );

      state = state.copyWith(
        items: merged,
        totalCount: response.count,
        currentPage: nextPage,
        lastPageFetchedCount: response.data.length,
        isLoadingMore: false,
        clearLoadMoreError: true,
      );
    } catch (error) {
      if (_isCancelled(error) || !_isActive(generation)) return;
      state = state.copyWith(isLoadingMore: false, loadMoreError: error);
    } finally {
      if (identical(_activeCancelToken, token)) {
        _activeCancelToken = null;
      }
    }
  }

  /// Creates an application, invalidates cache, and refreshes page 1.
  Future<JobApplication> createApplication(
    CreateApplicationRequest payload,
  ) async {
    final created = await ref
        .read(applicationsRepositoryProvider)
        .createApplication(payload);
    if (!ref.mounted) return created;
    ref.read(applicationsCacheProvider).clear();
    ref.read(applicationsRevisionProvider.notifier).bump();
    await refresh();
    return created;
  }

  /// Updates an application, invalidates cache, and updates the visible list.
  Future<JobApplication> updateApplication(
    String id,
    UpdateApplicationRequest payload,
  ) async {
    final updated = await ref
        .read(applicationsRepositoryProvider)
        .updateApplication(id, payload);
    if (!ref.mounted) return updated;
    ref.read(applicationsCacheProvider).clear();
    ref.read(applicationsRevisionProvider.notifier).bump();
    await refresh();
    return updated;
  }

  /// Soft-deletes an application (guarded against duplicate taps per item).
  Future<void> softDeleteApplication(String id) async {
    if (state.pendingItemIds.contains(id)) return;
    _setItemPending(id, true);
    try {
      await ref.read(applicationsRepositoryProvider).softDeleteApplication(id);
      if (!ref.mounted) return;
      ref.read(applicationsCacheProvider).clear();
      ref.read(applicationsRevisionProvider.notifier).bump();
      ref.read(interviewsRevisionProvider.notifier).bump();
      await refresh();
    } finally {
      if (ref.mounted) {
        _setItemPending(id, false);
      }
    }
  }

  /// Restores a soft-deleted application.
  Future<void> restoreApplication(String id) async {
    if (state.pendingItemIds.contains(id)) return;
    _setItemPending(id, true);
    try {
      await ref.read(applicationsRepositoryProvider).restoreApplication(id);
      if (!ref.mounted) return;
      ref.read(applicationsCacheProvider).clear();
      ref.read(applicationsRevisionProvider.notifier).bump();
      ref.read(interviewsRevisionProvider.notifier).bump();
      await refresh();
    } finally {
      if (ref.mounted) {
        _setItemPending(id, false);
      }
    }
  }

  /// Permanently deletes an application and its associated records.
  Future<void> permanentDeleteApplication(String id) async {
    if (state.pendingItemIds.contains(id)) return;
    _setItemPending(id, true);
    try {
      await ref
          .read(applicationsRepositoryProvider)
          .permanentDeleteApplication(id);
      if (!ref.mounted) return;
      ref.read(applicationsCacheProvider).clear();
      ref.read(applicationsRevisionProvider.notifier).bump();
      ref.read(interviewsRevisionProvider.notifier).bump();
      await refresh();
    } finally {
      if (ref.mounted) {
        _setItemPending(id, false);
      }
    }
  }

  Future<Object?> _fetchFirstPage({
    required int generation,
    required bool background,
  }) async {
    final userId = _userId;
    if (userId == null) return null;

    final token = CancelToken();
    _activeCancelToken = token;

    try {
      final response = await ref
          .read(applicationsRepositoryProvider)
          .listApplications(
            filters: _filters,
            page: 1,
            limit: kDefaultPageSize,
            cancelToken: token,
          );

      if (!_isActive(generation)) return null;

      final items = _mergeDeduplicated(const [], response.data);

      ref
          .read(applicationsCacheProvider)
          .write(
            userId: userId,
            filters: _filters,
            items: items,
            totalCount: response.count,
            loadedPage: 1,
            lastPageFetchedCount: response.data.length,
          );

      state = state.copyWith(
        items: items,
        totalCount: response.count,
        currentPage: 1,
        lastPageFetchedCount: response.data.length,
        isInitialLoading: false,
        isRefreshing: false,
        isLoadingMore: false,
        clearInitialError: true,
        clearLoadMoreError: true,
      );
      return null;
    } catch (error) {
      if (_isCancelled(error) || !_isActive(generation)) return null;
      if (background && state.items.isNotEmpty) {
        // Keep existing cached/loaded items intact on failed refresh.
        state = state.copyWith(isRefreshing: false, isInitialLoading: false);
      } else {
        state = state.copyWith(
          isInitialLoading: false,
          isRefreshing: false,
          initialError: error,
        );
      }
      return error;
    } finally {
      if (identical(_activeCancelToken, token)) {
        _activeCancelToken = null;
      }
    }
  }

  void _setItemPending(String id, bool pending) {
    final next = Set<String>.from(state.pendingItemIds);
    if (pending) {
      next.add(id);
    } else {
      next.remove(id);
    }
    state = state.copyWith(pendingItemIds: Set.unmodifiable(next));
  }

  List<JobApplication> _mergeDeduplicated(
    List<JobApplication> existing,
    List<JobApplication> incoming,
  ) {
    final seen = <String>{for (final item in existing) item.id};
    final result = <JobApplication>[...existing];
    for (final item in incoming) {
      if (seen.add(item.id)) {
        result.add(item);
      }
    }
    return List.unmodifiable(result);
  }

  bool _isActive(int generation) => ref.mounted && _generation == generation;

  bool _isCancelled(Object error) {
    if (error is DioException && error.type == DioExceptionType.cancel) {
      return true;
    }
    if (error is UnexpectedApiException && error.cause is DioException) {
      return (error.cause as DioException).type == DioExceptionType.cancel;
    }
    return false;
  }

  void _cancelInFlight() {
    final token = _activeCancelToken;
    _activeCancelToken = null;
    if (token != null && !token.isCancelled) {
      token.cancel('Superseded by a newer applications request.');
    }
  }
}

final applicationsListProvider =
    NotifierProvider<ApplicationsListNotifier, ApplicationsListState>(
      ApplicationsListNotifier.new,
    );

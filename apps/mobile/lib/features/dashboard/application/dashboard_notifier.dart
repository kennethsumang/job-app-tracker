import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/application/applications_list_notifier.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/dashboard/application/dashboard_cache.dart';
import 'package:mobile/features/dashboard/data/dashboard_constants.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Immutable UI state for the authenticated Dashboard screen.
class DashboardState {
  const DashboardState({
    this.totalCount,
    this.isLoadingTotal = false,
    this.totalError,
    this.inProgressCount,
    this.isLoadingInProgress = false,
    this.inProgressError,
    this.upcomingInterview,
    this.upcomingApplication,
    this.isLoadingUpcomingInterview = false,
    this.upcomingInterviewError,
    this.isRefreshing = false,
  });

  final int? totalCount;
  final bool isLoadingTotal;
  final Object? totalError;

  final int? inProgressCount;
  final bool isLoadingInProgress;
  final Object? inProgressError;

  final JobApplicationInterview? upcomingInterview;
  final JobApplication? upcomingApplication;
  final bool isLoadingUpcomingInterview;
  final Object? upcomingInterviewError;

  final bool isRefreshing;

  /// True when both the upcoming interview and its parent application are
  /// ready to be rendered.
  bool get hasUpcomingInterview =>
      !isLoadingUpcomingInterview &&
      upcomingInterview != null &&
      upcomingApplication != null;

  /// True when either summary metric failed and has no cached value to show.
  bool get hasCountsErrorWithoutData =>
      (totalCount == null && totalError != null && !isLoadingTotal) ||
      (inProgressCount == null &&
          inProgressError != null &&
          !isLoadingInProgress);

  /// First available error among failed summary counters.
  Object? get countsError =>
      (totalCount == null ? totalError : null) ??
      (inProgressCount == null ? inProgressError : null);

  DashboardState copyWith({
    int? totalCount,
    bool? isLoadingTotal,
    Object? totalError,
    bool clearTotalError = false,
    int? inProgressCount,
    bool? isLoadingInProgress,
    Object? inProgressError,
    bool clearInProgressError = false,
    JobApplicationInterview? upcomingInterview,
    bool clearUpcomingInterview = false,
    JobApplication? upcomingApplication,
    bool clearUpcomingApplication = false,
    bool? isLoadingUpcomingInterview,
    Object? upcomingInterviewError,
    bool clearUpcomingInterviewError = false,
    bool? isRefreshing,
  }) {
    return DashboardState(
      totalCount: totalCount ?? this.totalCount,
      isLoadingTotal: isLoadingTotal ?? this.isLoadingTotal,
      totalError: clearTotalError ? null : (totalError ?? this.totalError),
      inProgressCount: inProgressCount ?? this.inProgressCount,
      isLoadingInProgress: isLoadingInProgress ?? this.isLoadingInProgress,
      inProgressError: clearInProgressError
          ? null
          : (inProgressError ?? this.inProgressError),
      upcomingInterview: clearUpcomingInterview
          ? null
          : (upcomingInterview ?? this.upcomingInterview),
      upcomingApplication: clearUpcomingApplication
          ? null
          : (upcomingApplication ?? this.upcomingApplication),
      isLoadingUpcomingInterview:
          isLoadingUpcomingInterview ?? this.isLoadingUpcomingInterview,
      upcomingInterviewError: clearUpcomingInterviewError
          ? null
          : (upcomingInterviewError ?? this.upcomingInterviewError),
      isRefreshing: isRefreshing ?? this.isRefreshing,
    );
  }
}

/// Manages Dashboard metrics, upcoming interview loading, SWR caching,
/// timezone updates, cross-feature mutation invalidation, and offline
/// recovery/fast-fail UX.
class DashboardNotifier extends Notifier<DashboardState> {
  final List<CancelToken> _countsTokens = <CancelToken>[];
  final List<CancelToken> _interviewTokens = <CancelToken>[];
  int _countsGeneration = 0;
  int _interviewGeneration = 0;
  String? _userId;
  String _timezone = 'UTC';
  bool _suppressNextAppsRevision = false;

  @override
  DashboardState build() {
    final userId = ref.watch(
      authNotifierProvider.select(
        (authState) =>
            authState is AuthAuthenticated ? authState.user.id : null,
      ),
    );
    final rawTimezone = ref.watch(deviceTimezoneProvider);
    final timezone = TimezoneUtils.normalizeIanaTimezone(rawTimezone) ?? 'UTC';

    _userId = userId;
    _timezone = timezone;
    _cancelCounts();
    _cancelInterview();
    final countsGen = ++_countsGeneration;
    final interviewGen = ++_interviewGeneration;

    ref.onDispose(() {
      _countsGeneration++;
      _interviewGeneration++;
      _cancelCounts();
      _cancelInterview();
    });

    if (userId == null) {
      return const DashboardState();
    }

    // Automatically recover failed slices or revalidate stale cache on reconnect.
    ref.listen<ConnectivityStatus>(connectivityProvider, (previous, next) {
      if (previous == ConnectivityStatus.offline &&
          next != ConnectivityStatus.offline) {
        final hasFailure =
            state.totalError != null ||
            state.inProgressError != null ||
            state.upcomingInterviewError != null;
        if (hasFailure) {
          unawaited(retryFailed());
        } else {
          unawaited(revalidateIfStale());
        }
      }
    });

    // React to application mutations anywhere in the app.
    ref.listen<int>(applicationsRevisionProvider, (previous, next) {
      if (previous == next) return;
      if (_suppressNextAppsRevision) {
        _suppressNextAppsRevision = false;
        return;
      }
      final currentUserId = _userId;
      if (currentUserId == null) return;
      ref.read(dashboardCacheProvider).clearCounts();
      if (ref.read(connectivityProvider) == ConnectivityStatus.offline) return;
      final nextCountsGen = _beginCountsRequest();
      unawaited(
        _fetchCounts(generation: nextCountsGen, background: true).then((_) {
          _finishRefreshingIfIdle();
        }),
      );
      // If an upcoming interview is currently shown, refresh its parent
      // application in case its title or company name was edited.
      final activeInterview = state.upcomingInterview;
      if (activeInterview != null) {
        final nextInterviewGen = _beginInterviewRequest();
        unawaited(
          _refreshUpcomingApplicationOnly(
            generation: nextInterviewGen,
            interview: activeInterview,
          ),
        );
      }
    });

    // React to interview mutations or application deletion/restoration.
    ref.listen<int>(interviewsRevisionProvider, (previous, next) {
      if (previous == next) return;
      final currentUserId = _userId;
      if (currentUserId == null) return;
      ref.read(dashboardCacheProvider).clearUpcomingInterview();
      if (ref.read(connectivityProvider) == ConnectivityStatus.offline) return;
      final nextInterviewGen = _beginInterviewRequest();
      unawaited(
        _fetchUpcomingInterview(
          generation: nextInterviewGen,
          background: true,
        ).then((_) {
          _finishRefreshingIfIdle();
        }),
      );
    });

    final cache = ref.read(dashboardCacheProvider);
    final cachedCounts = cache.readCounts(userId);
    final cachedInterview = cache.readUpcomingInterview(userId);

    final shouldFetchCounts =
        cachedCounts == null || cache.isCountsStale(cachedCounts);
    final shouldFetchInterview =
        cachedInterview == null ||
        cache.isUpcomingInterviewStale(
          cachedInterview,
          currentTimezone: timezone,
        );

    final isBackgroundCounts = cachedCounts != null;
    final isBackgroundInterview = cachedInterview != null;

    if (shouldFetchCounts) {
      unawaited(
        Future<void>.microtask(
          () => _fetchCounts(
            generation: countsGen,
            background: isBackgroundCounts,
          ),
        ),
      );
    }
    if (shouldFetchInterview) {
      unawaited(
        Future<void>.microtask(
          () => _fetchUpcomingInterview(
            generation: interviewGen,
            background: isBackgroundInterview,
          ),
        ),
      );
    }

    return DashboardState(
      totalCount: cachedCounts?.totalCount,
      inProgressCount: cachedCounts?.inProgressCount,
      isLoadingTotal: shouldFetchCounts && !isBackgroundCounts,
      isLoadingInProgress: shouldFetchCounts && !isBackgroundCounts,
      upcomingInterview: cachedInterview?.interview,
      upcomingApplication: cachedInterview?.application,
      isLoadingUpcomingInterview:
          shouldFetchInterview && !isBackgroundInterview,
      isRefreshing:
          (shouldFetchCounts && isBackgroundCounts) ||
          (shouldFetchInterview && isBackgroundInterview),
    );
  }

  /// Pull-to-refresh handler that checks real reachability when offline,
  /// preserves cached values on error, and returns the first error (if any)
  /// so the screen can display a non-destructive SnackBar.
  Future<Object?> refresh() async {
    if (_userId == null) return null;

    final isOnline = await _ensureOnline();
    if (!ref.mounted) return null;
    if (!isOnline) {
      state = state.copyWith(isRefreshing: false);
      return const NetworkUnavailableException();
    }

    final countsGen = _beginCountsRequest();
    final interviewGen = _beginInterviewRequest();

    final hasExistingData =
        state.totalCount != null ||
        state.inProgressCount != null ||
        state.upcomingInterview != null;

    state = state.copyWith(
      isRefreshing: hasExistingData,
      isLoadingTotal: state.totalCount == null,
      isLoadingInProgress: state.inProgressCount == null,
      isLoadingUpcomingInterview: state.upcomingInterview == null,
      clearTotalError: true,
      clearInProgressError: true,
      clearUpcomingInterviewError: true,
    );

    final results = await Future.wait<Object?>([
      _fetchCounts(generation: countsGen, background: hasExistingData),
      _fetchUpcomingInterview(
        generation: interviewGen,
        background: hasExistingData,
      ),
    ]);

    if (ref.mounted) {
      state = state.copyWith(isRefreshing: false);
    }

    for (final error in results) {
      if (error != null) return error;
    }
    return null;
  }

  /// Retries only failed or unloaded sections, failing fast when still offline.
  Future<void> retryFailed() async {
    if (_userId == null) return;

    final isOnline = await _ensureOnline();
    if (!ref.mounted) return;
    if (!isOnline) {
      const offline = NetworkUnavailableException();
      state = state.copyWith(
        isLoadingTotal: false,
        isLoadingInProgress: false,
        isLoadingUpcomingInterview: false,
        isRefreshing: false,
        totalError: state.totalCount == null ? offline : state.totalError,
        inProgressError: state.inProgressCount == null
            ? offline
            : state.inProgressError,
        upcomingInterviewError: state.upcomingInterview == null
            ? offline
            : state.upcomingInterviewError,
      );
      return;
    }

    final needCounts =
        state.totalCount == null ||
        state.inProgressCount == null ||
        state.totalError != null ||
        state.inProgressError != null;
    final needInterview =
        state.upcomingInterviewError != null ||
        (!state.isLoadingUpcomingInterview && state.upcomingInterview == null);

    final futures = <Future<Object?>>[];
    if (needCounts) {
      final gen = _beginCountsRequest();
      state = state.copyWith(
        isLoadingTotal: state.totalCount == null,
        isLoadingInProgress: state.inProgressCount == null,
        clearTotalError: true,
        clearInProgressError: true,
      );
      futures.add(
        _fetchCounts(
          generation: gen,
          background: state.totalCount != null && state.inProgressCount != null,
        ),
      );
    }
    if (needInterview) {
      final gen = _beginInterviewRequest();
      state = state.copyWith(
        isLoadingUpcomingInterview: state.upcomingInterview == null,
        clearUpcomingInterviewError: true,
      );
      futures.add(
        _fetchUpcomingInterview(
          generation: gen,
          background: state.upcomingInterview != null,
        ),
      );
    }

    if (futures.isNotEmpty) {
      await Future.wait<Object?>(futures);
      _finishRefreshingIfIdle();
    }
  }

  /// Revalidates only stale or missing cache slices (used on tab focus and app
  /// resume). Skipped silently while offline so cached data stays untouched.
  Future<void> revalidateIfStale() async {
    final userId = _userId;
    if (userId == null) return;
    if (ref.read(connectivityProvider) == ConnectivityStatus.offline) return;

    final cache = ref.read(dashboardCacheProvider);
    final cachedCounts = cache.readCounts(userId);
    final cachedInterview = cache.readUpcomingInterview(userId);

    final needCounts =
        cachedCounts == null || cache.isCountsStale(cachedCounts);
    final needInterview =
        cachedInterview == null ||
        cache.isUpcomingInterviewStale(
          cachedInterview,
          currentTimezone: _timezone,
        );

    if (!needCounts && !needInterview) return;

    final futures = <Future<Object?>>[];
    if (needCounts) {
      final gen = _beginCountsRequest();
      futures.add(
        _fetchCounts(generation: gen, background: cachedCounts != null),
      );
    }
    if (needInterview) {
      final gen = _beginInterviewRequest();
      futures.add(
        _fetchUpcomingInterview(
          generation: gen,
          background: cachedInterview != null,
        ),
      );
    }

    if (futures.isNotEmpty && ref.mounted) {
      state = state.copyWith(
        isRefreshing:
            (needCounts && cachedCounts != null) ||
            (needInterview && cachedInterview != null),
      );
    }
    await Future.wait<Object?>(futures);
    _finishRefreshingIfIdle();
  }

  /// Creates a new `DRAFT` application through the shared list notifier,
  /// failing fast when offline so the sheet preserves entered values.
  Future<JobApplication> createApplication(
    CreateApplicationRequest payload,
  ) async {
    final isOnline = await _ensureOnline();
    if (!isOnline) {
      throw const NetworkUnavailableException();
    }

    _suppressNextAppsRevision = true;
    try {
      final created = await ref
          .read(applicationsListProvider.notifier)
          .createApplication(payload);
      if (!ref.mounted) return created;

      ref.read(dashboardCacheProvider).clearCounts();
      final gen = _beginCountsRequest();
      await _fetchCounts(generation: gen, background: true);
      return created;
    } finally {
      _suppressNextAppsRevision = false;
    }
  }

  Future<bool> _ensureOnline() async {
    if (ref.read(connectivityProvider) != ConnectivityStatus.offline) {
      return true;
    }
    return ref.read(connectivityProvider.notifier).recheck();
  }

  Future<Object?> _fetchCounts({
    required int generation,
    required bool background,
  }) async {
    final userId = _userId;
    if (userId == null) return null;

    final totalToken = _trackCountsToken();
    final inProgressToken = _trackCountsToken();
    final repo = ref.read(applicationsRepositoryProvider);

    int? totalResult;
    int? inProgressResult;
    Object? totalErr;
    Object? inProgressErr;

    await Future.wait<void>([
      () async {
        try {
          totalResult = await repo.getApplicationsCount(
            cancelToken: totalToken,
          );
        } catch (error) {
          if (!_isCancelled(error)) {
            totalErr = error;
          }
        } finally {
          _countsTokens.remove(totalToken);
        }
      }(),
      () async {
        try {
          inProgressResult = await repo.getApplicationsCount(
            filters: kInProgressFilters,
            cancelToken: inProgressToken,
          );
        } catch (error) {
          if (!_isCancelled(error)) {
            inProgressErr = error;
          }
        } finally {
          _countsTokens.remove(inProgressToken);
        }
      }(),
    ]);

    if (!_isCountsActive(generation)) return null;

    final resolvedTotal = totalResult ?? state.totalCount;
    final resolvedInProgress = inProgressResult ?? state.inProgressCount;

    if (totalResult != null && inProgressResult != null) {
      ref
          .read(dashboardCacheProvider)
          .writeCounts(
            userId: userId,
            totalCount: totalResult!,
            inProgressCount: inProgressResult!,
          );
    }

    state = state.copyWith(
      totalCount: resolvedTotal,
      isLoadingTotal: false,
      totalError: totalResult != null ? null : totalErr,
      clearTotalError: totalResult != null,
      inProgressCount: resolvedInProgress,
      isLoadingInProgress: false,
      inProgressError: inProgressResult != null ? null : inProgressErr,
      clearInProgressError: inProgressResult != null,
    );

    _finishRefreshingIfIdle();

    return totalErr ?? inProgressErr;
  }

  Future<Object?> _fetchUpcomingInterview({
    required int generation,
    required bool background,
  }) async {
    final userId = _userId;
    if (userId == null) return null;

    final timezone = _timezone;
    final fromMinuteUtc = DateFormatter.truncateToMinuteUtc(
      ref.read(dashboardCacheProvider).now(),
    );
    final interviewToken = _trackInterviewToken();

    try {
      final interviews = await ref
          .read(interviewsRepositoryProvider)
          .listUpcomingInterviews(
            from: fromMinuteUtc,
            timezone: timezone,
            top: 1,
            cancelToken: interviewToken,
          );

      if (!_isInterviewActive(generation)) return null;

      final nextInterview = interviews.isNotEmpty ? interviews.first : null;
      if (nextInterview == null) {
        ref
            .read(dashboardCacheProvider)
            .writeUpcomingInterview(
              userId: userId,
              interview: null,
              application: null,
              timezone: timezone,
              fromMinuteUtc: fromMinuteUtc,
            );
        state = state.copyWith(
          clearUpcomingInterview: true,
          clearUpcomingApplication: true,
          isLoadingUpcomingInterview: false,
          clearUpcomingInterviewError: true,
        );
        return null;
      }

      // Check shared ApplicationsCache before hitting GET /api/applications/:id.
      final appsCache = ref.read(applicationsCacheProvider);
      final cachedDetail = appsCache.readDetail(
        userId,
        nextInterview.applicationId,
      );
      if (cachedDetail != null && !appsCache.isDetailEntryStale(cachedDetail)) {
        ref
            .read(dashboardCacheProvider)
            .writeUpcomingInterview(
              userId: userId,
              interview: nextInterview,
              application: cachedDetail.application,
              timezone: timezone,
              fromMinuteUtc: fromMinuteUtc,
            );
        state = state.copyWith(
          upcomingInterview: nextInterview,
          upcomingApplication: cachedDetail.application,
          isLoadingUpcomingInterview: false,
          clearUpcomingInterviewError: true,
        );
        return null;
      }

      final appToken = _trackInterviewToken();
      try {
        final app = await ref
            .read(applicationsRepositoryProvider)
            .getApplication(nextInterview.applicationId, cancelToken: appToken);

        if (!_isInterviewActive(generation)) return null;

        appsCache.writeDetail(userId: userId, application: app);
        ref
            .read(dashboardCacheProvider)
            .writeUpcomingInterview(
              userId: userId,
              interview: nextInterview,
              application: app,
              timezone: timezone,
              fromMinuteUtc: fromMinuteUtc,
            );

        state = state.copyWith(
          upcomingInterview: nextInterview,
          upcomingApplication: app,
          isLoadingUpcomingInterview: false,
          clearUpcomingInterviewError: true,
        );
        return null;
      } catch (error) {
        if (_isCancelled(error) || !_isInterviewActive(generation)) return null;

        // If we already have the exact parent application cached in memory,
        // keep showing it while surfacing the refresh error to callers.
        final fallbackApp =
            (state.upcomingApplication?.id == nextInterview.applicationId
                ? state.upcomingApplication
                : null) ??
            cachedDetail?.application ??
            appsCache.findApplicationInLists(
              userId,
              nextInterview.applicationId,
            );

        if (fallbackApp != null) {
          state = state.copyWith(
            upcomingInterview: nextInterview,
            upcomingApplication: fallbackApp,
            isLoadingUpcomingInterview: false,
            upcomingInterviewError: error,
          );
        } else {
          state = state.copyWith(
            clearUpcomingInterview: true,
            clearUpcomingApplication: true,
            isLoadingUpcomingInterview: false,
            upcomingInterviewError: error,
          );
        }
        return error;
      } finally {
        _interviewTokens.remove(appToken);
      }
    } catch (error) {
      if (_isCancelled(error) || !_isInterviewActive(generation)) return null;

      if (background && state.upcomingInterview != null) {
        state = state.copyWith(
          isLoadingUpcomingInterview: false,
          upcomingInterviewError: error,
        );
      } else {
        state = state.copyWith(
          clearUpcomingInterview: true,
          clearUpcomingApplication: true,
          isLoadingUpcomingInterview: false,
          upcomingInterviewError: error,
        );
      }
      return error;
    } finally {
      _interviewTokens.remove(interviewToken);
    }
  }

  Future<void> _refreshUpcomingApplicationOnly({
    required int generation,
    required JobApplicationInterview interview,
  }) async {
    final userId = _userId;
    if (userId == null) return;
    final token = _trackInterviewToken();
    try {
      final app = await ref
          .read(applicationsRepositoryProvider)
          .getApplication(interview.applicationId, cancelToken: token);
      if (!_isInterviewActive(generation)) return;

      ref
          .read(applicationsCacheProvider)
          .writeDetail(userId: userId, application: app);
      ref
          .read(dashboardCacheProvider)
          .writeUpcomingInterview(
            userId: userId,
            interview: interview,
            application: app,
            timezone: _timezone,
            fromMinuteUtc: DateFormatter.truncateToMinuteUtc(
              ref.read(dashboardCacheProvider).now(),
            ),
          );
      state = state.copyWith(upcomingApplication: app);
    } catch (_) {
      // Non-fatal: keep previously rendered interview card intact.
    } finally {
      _interviewTokens.remove(token);
    }
  }

  int _beginCountsRequest() {
    _cancelCounts();
    return ++_countsGeneration;
  }

  int _beginInterviewRequest() {
    _cancelInterview();
    return ++_interviewGeneration;
  }

  void _finishRefreshingIfIdle() {
    if (!ref.mounted) return;
    if (_countsTokens.isEmpty && _interviewTokens.isEmpty) {
      state = state.copyWith(isRefreshing: false);
    }
  }

  CancelToken _trackCountsToken() {
    final token = CancelToken();
    _countsTokens.add(token);
    return token;
  }

  CancelToken _trackInterviewToken() {
    final token = CancelToken();
    _interviewTokens.add(token);
    return token;
  }

  bool _isCountsActive(int generation) =>
      ref.mounted && _countsGeneration == generation;

  bool _isInterviewActive(int generation) =>
      ref.mounted && _interviewGeneration == generation;

  bool _isCancelled(Object error) {
    if (error is DioException && error.type == DioExceptionType.cancel) {
      return true;
    }
    if (error is UnexpectedApiException && error.cause is DioException) {
      return (error.cause as DioException).type == DioExceptionType.cancel;
    }
    return false;
  }

  void _cancelCounts() {
    for (final token in List<CancelToken>.of(_countsTokens)) {
      if (!token.isCancelled) {
        token.cancel('Superseded by a newer dashboard counts request.');
      }
    }
    _countsTokens.clear();
  }

  void _cancelInterview() {
    for (final token in List<CancelToken>.of(_interviewTokens)) {
      if (!token.isCancelled) {
        token.cancel('Superseded by a newer dashboard interview request.');
      }
    }
    _interviewTokens.clear();
  }
}

final dashboardProvider = NotifierProvider<DashboardNotifier, DashboardState>(
  DashboardNotifier.new,
);

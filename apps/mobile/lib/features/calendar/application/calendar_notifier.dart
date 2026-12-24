import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/calendar/application/calendar_cache.dart';
import 'package:mobile/features/calendar/data/models/calendar_models.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Immutable UI state for the Calendar screen.
@immutable
class CalendarState {
  const CalendarState({
    required this.focusedYear,
    required this.focusedMonth,
    required this.firstDayOfWeekIndex,
    required this.deviceTimezone,
    required this.today,
    required this.grid,
    this.eventsByDay = const <CalendarDay, List<CalendarEvent>>{},
    this.hasLoadedCurrentRange = false,
    this.isLoadingInitial = false,
    this.isRefreshing = false,
    this.error,
  });

  final int focusedYear;
  final int focusedMonth;
  final int firstDayOfWeekIndex;
  final String deviceTimezone;
  final CalendarDay today;
  final CalendarVisibleGrid grid;
  final Map<CalendarDay, List<CalendarEvent>> eventsByDay;
  final bool hasLoadedCurrentRange;
  final bool isLoadingInitial;
  final bool isRefreshing;
  final Object? error;

  bool get isViewingCurrentMonth =>
      focusedYear == today.year && focusedMonth == today.month;

  bool get hasErrorWithoutData =>
      !hasLoadedCurrentRange && error != null && !isLoadingInitial;

  List<CalendarEvent> eventsForDay(CalendarDay day) =>
      eventsByDay[day] ?? const <CalendarEvent>[];

  CalendarState copyWith({
    int? focusedYear,
    int? focusedMonth,
    int? firstDayOfWeekIndex,
    String? deviceTimezone,
    CalendarDay? today,
    CalendarVisibleGrid? grid,
    Map<CalendarDay, List<CalendarEvent>>? eventsByDay,
    bool? hasLoadedCurrentRange,
    bool? isLoadingInitial,
    bool? isRefreshing,
    Object? error,
    bool clearError = false,
  }) {
    return CalendarState(
      focusedYear: focusedYear ?? this.focusedYear,
      focusedMonth: focusedMonth ?? this.focusedMonth,
      firstDayOfWeekIndex: firstDayOfWeekIndex ?? this.firstDayOfWeekIndex,
      deviceTimezone: deviceTimezone ?? this.deviceTimezone,
      today: today ?? this.today,
      grid: grid ?? this.grid,
      eventsByDay: eventsByDay ?? this.eventsByDay,
      hasLoadedCurrentRange:
          hasLoadedCurrentRange ?? this.hasLoadedCurrentRange,
      isLoadingInitial: isLoadingInitial ?? this.isLoadingInitial,
      isRefreshing: isRefreshing ?? this.isRefreshing,
      error: clearError ? null : (error ?? this.error),
    );
  }
}

/// Manages the Calendar screen's visible month, timezone-aware range queries,
/// in-memory SWR caching, cross-month parent application resolution,
/// cross-feature mutation invalidation, and offline/reconnection UX.
class CalendarNotifier extends Notifier<CalendarState> {
  static const int _maxParentLookupConcurrency = 5;

  final List<CancelToken> _activeTokens = <CancelToken>[];
  int _generation = 0;
  String? _userId;
  int? _focusedYear;
  int? _focusedMonth;
  int _firstDayOfWeekIndex = 0;

  @override
  CalendarState build() {
    final userId = ref.watch(
      authNotifierProvider.select(
        (authState) =>
            authState is AuthAuthenticated ? authState.user.id : null,
      ),
    );
    final rawTimezone = ref.watch(deviceTimezoneProvider);
    final timezone = TimezoneUtils.normalizeIanaTimezone(rawTimezone) ?? 'UTC';
    final cache = ref.read(calendarCacheProvider);

    final isUserSwitch = _userId != null && _userId != userId;
    _userId = userId;
    _cancelActive();
    final gen = ++_generation;

    ref.onDispose(() {
      _generation++;
      _cancelActive();
    });

    final today = CalendarDay.todayInTimezone(
      timezone,
      nowUtc: cache.now().toUtc(),
    );

    if (userId == null || isUserSwitch) {
      _focusedYear = today.year;
      _focusedMonth = today.month;
    } else {
      _focusedYear ??= today.year;
      _focusedMonth ??= today.month;
    }

    final year = _focusedYear!;
    final month = _focusedMonth!;
    final grid = CalendarVisibleGrid.forMonth(
      year: year,
      month: month,
      deviceTimezone: timezone,
      firstDayOfWeekIndex: _firstDayOfWeekIndex,
    );

    if (userId == null) {
      return CalendarState(
        focusedYear: year,
        focusedMonth: month,
        firstDayOfWeekIndex: _firstDayOfWeekIndex,
        deviceTimezone: timezone,
        today: today,
        grid: grid,
      );
    }

    // Automatically recover failed ranges or revalidate stale cache when
    // connectivity returns.
    ref.listen<ConnectivityStatus>(connectivityProvider, (previous, next) {
      if (previous == ConnectivityStatus.offline &&
          next != ConnectivityStatus.offline) {
        if (!state.hasLoadedCurrentRange && state.error != null) {
          unawaited(retry());
        } else {
          unawaited(revalidateIfStale());
        }
      }
    });

    // Invalidate and silently refresh when any application or interview is
    // mutated elsewhere in the app.
    void handleExternalMutation(int? previous, int next) {
      if (previous == next || _userId == null) return;
      ref.read(calendarCacheProvider).clear();
      if (ref.read(connectivityProvider) == ConnectivityStatus.offline) return;
      final nextGen = _beginRequest();
      unawaited(
        _fetchRange(
          generation: nextGen,
          grid: state.grid,
          background: state.hasLoadedCurrentRange,
        ),
      );
    }

    ref.listen<int>(applicationsRevisionProvider, handleExternalMutation);
    ref.listen<int>(interviewsRevisionProvider, handleExternalMutation);

    final cached = cache.read(userId, grid.rangeKey);
    final isOffline =
        ref.read(connectivityProvider) == ConnectivityStatus.offline;

    if (cached != null) {
      final eventsByDay = buildCalendarEventsByDay(
        interviews: cached.interviews,
        appliedApplications: cached.appliedApplications,
        applicationsById: cached.applicationsById,
        deviceTimezone: timezone,
      );
      final shouldRevalidate = cache.isStale(cached) && !isOffline;
      if (shouldRevalidate) {
        unawaited(
          Future<void>.microtask(
            () => _fetchRange(
              generation: gen,
              grid: grid,
              background: true,
            ),
          ),
        );
      }
      return CalendarState(
        focusedYear: year,
        focusedMonth: month,
        firstDayOfWeekIndex: _firstDayOfWeekIndex,
        deviceTimezone: timezone,
        today: today,
        grid: grid,
        eventsByDay: eventsByDay,
        hasLoadedCurrentRange: true,
        isRefreshing: shouldRevalidate,
      );
    }

    if (isOffline) {
      return CalendarState(
        focusedYear: year,
        focusedMonth: month,
        firstDayOfWeekIndex: _firstDayOfWeekIndex,
        deviceTimezone: timezone,
        today: today,
        grid: grid,
        error: const NetworkUnavailableException(),
      );
    }

    unawaited(
      Future<void>.microtask(
        () => _fetchRange(generation: gen, grid: grid, background: false),
      ),
    );

    return CalendarState(
      focusedYear: year,
      focusedMonth: month,
      firstDayOfWeekIndex: _firstDayOfWeekIndex,
      deviceTimezone: timezone,
      today: today,
      grid: grid,
      isLoadingInitial: true,
    );
  }

  /// Syncs the locale's first-day-of-week (`0` = Sunday, `1` = Monday, ...).
  void setFirstDayOfWeek(int firstDayOfWeekIndex) {
    final normalized = ((firstDayOfWeekIndex % 7) + 7) % 7;
    if (normalized == _firstDayOfWeekIndex) return;
    _firstDayOfWeekIndex = normalized;
    _navigateToMonth(state.focusedYear, state.focusedMonth);
  }

  /// Navigates one month backward.
  void goToPreviousMonth() {
    final nextMonth = state.focusedMonth == 1 ? 12 : state.focusedMonth - 1;
    final nextYear =
        state.focusedMonth == 1 ? state.focusedYear - 1 : state.focusedYear;
    _navigateToMonth(nextYear, nextMonth);
  }

  /// Navigates one month forward.
  void goToNextMonth() {
    final nextMonth = state.focusedMonth == 12 ? 1 : state.focusedMonth + 1;
    final nextYear =
        state.focusedMonth == 12 ? state.focusedYear + 1 : state.focusedYear;
    _navigateToMonth(nextYear, nextMonth);
  }

  /// Jumps back to the current month in the active device timezone.
  void goToToday() {
    final today = CalendarDay.todayInTimezone(
      state.deviceTimezone,
      nowUtc: ref.read(calendarCacheProvider).now().toUtc(),
    );
    _navigateToMonth(today.year, today.month, refreshedToday: today);
  }

  /// Pull-to-refresh handler that verifies reachability when offline,
  /// preserves cached events on failure, and returns any error so the screen
  /// can show a non-destructive SnackBar.
  Future<Object?> refresh() async {
    if (_userId == null) return null;

    final isOnline = await _ensureOnline();
    if (!ref.mounted) return null;
    if (!isOnline) {
      state = state.copyWith(isRefreshing: false);
      return const NetworkUnavailableException();
    }

    final gen = _beginRequest();
    final hasData = state.hasLoadedCurrentRange;
    state = state.copyWith(
      isRefreshing: hasData,
      isLoadingInitial: !hasData,
      clearError: true,
    );

    return _fetchRange(
      generation: gen,
      grid: state.grid,
      background: hasData,
    );
  }

  /// Retries loading the currently visible month, failing fast if still
  /// offline after an active reachability recheck.
  Future<void> retry() async {
    if (_userId == null) return;

    final isOnline = await _ensureOnline();
    if (!ref.mounted) return;
    if (!isOnline) {
      state = state.copyWith(
        isLoadingInitial: false,
        isRefreshing: false,
        error: state.hasLoadedCurrentRange
            ? state.error
            : const NetworkUnavailableException(),
      );
      return;
    }

    final gen = _beginRequest();
    final hasData = state.hasLoadedCurrentRange;
    state = state.copyWith(
      isLoadingInitial: !hasData,
      isRefreshing: hasData,
      clearError: true,
    );
    await _fetchRange(generation: gen, grid: state.grid, background: hasData);
  }

  /// Silently revalidates the current month if stale or missing (called on
  /// Calendar tab focus and app resume). Skipped while offline so cached data
  /// stays untouched.
  Future<void> revalidateIfStale() async {
    final userId = _userId;
    if (userId == null) return;

    // Refresh `today` in case midnight rolled over while the app was idle.
    final cache = ref.read(calendarCacheProvider);
    final freshToday = CalendarDay.todayInTimezone(
      state.deviceTimezone,
      nowUtc: cache.now().toUtc(),
    );
    if (freshToday != state.today) {
      state = state.copyWith(today: freshToday);
    }

    if (ref.read(connectivityProvider) == ConnectivityStatus.offline) return;

    final cached = cache.read(userId, state.grid.rangeKey);
    final shouldFetch = cached == null || cache.isStale(cached);
    if (!shouldFetch) return;

    final gen = _beginRequest();
    final hasData = state.hasLoadedCurrentRange;
    state = state.copyWith(
      isRefreshing: hasData,
      isLoadingInitial: !hasData,
      clearError: true,
    );
    await _fetchRange(generation: gen, grid: state.grid, background: hasData);
  }

  void _navigateToMonth(
    int year,
    int month, {
    CalendarDay? refreshedToday,
  }) {
    _focusedYear = year;
    _focusedMonth = month;

    final userId = _userId;
    final cache = ref.read(calendarCacheProvider);
    final today =
        refreshedToday ??
        CalendarDay.todayInTimezone(
          state.deviceTimezone,
          nowUtc: cache.now().toUtc(),
        );
    final grid = CalendarVisibleGrid.forMonth(
      year: year,
      month: month,
      deviceTimezone: state.deviceTimezone,
      firstDayOfWeekIndex: _firstDayOfWeekIndex,
    );

    final gen = _beginRequest();

    if (userId == null) {
      state = state.copyWith(
        focusedYear: year,
        focusedMonth: month,
        firstDayOfWeekIndex: _firstDayOfWeekIndex,
        today: today,
        grid: grid,
        eventsByDay: const <CalendarDay, List<CalendarEvent>>{},
        hasLoadedCurrentRange: false,
        isLoadingInitial: false,
        isRefreshing: false,
        clearError: true,
      );
      return;
    }

    final cached = cache.read(userId, grid.rangeKey);
    final isOffline =
        ref.read(connectivityProvider) == ConnectivityStatus.offline;

    if (cached != null) {
      final eventsByDay = buildCalendarEventsByDay(
        interviews: cached.interviews,
        appliedApplications: cached.appliedApplications,
        applicationsById: cached.applicationsById,
        deviceTimezone: state.deviceTimezone,
      );
      final shouldRevalidate = cache.isStale(cached) && !isOffline;
      state = state.copyWith(
        focusedYear: year,
        focusedMonth: month,
        firstDayOfWeekIndex: _firstDayOfWeekIndex,
        today: today,
        grid: grid,
        eventsByDay: eventsByDay,
        hasLoadedCurrentRange: true,
        isLoadingInitial: false,
        isRefreshing: shouldRevalidate,
        clearError: true,
      );
      if (shouldRevalidate) {
        unawaited(
          _fetchRange(generation: gen, grid: grid, background: true),
        );
      }
      return;
    }

    if (isOffline) {
      state = state.copyWith(
        focusedYear: year,
        focusedMonth: month,
        firstDayOfWeekIndex: _firstDayOfWeekIndex,
        today: today,
        grid: grid,
        eventsByDay: const <CalendarDay, List<CalendarEvent>>{},
        hasLoadedCurrentRange: false,
        isLoadingInitial: false,
        isRefreshing: false,
        error: const NetworkUnavailableException(),
      );
      return;
    }

    state = state.copyWith(
      focusedYear: year,
      focusedMonth: month,
      firstDayOfWeekIndex: _firstDayOfWeekIndex,
      today: today,
      grid: grid,
      eventsByDay: const <CalendarDay, List<CalendarEvent>>{},
      hasLoadedCurrentRange: false,
      isLoadingInitial: true,
      isRefreshing: false,
      clearError: true,
    );
    unawaited(_fetchRange(generation: gen, grid: grid, background: false));
  }

  Future<Object?> _fetchRange({
    required int generation,
    required CalendarVisibleGrid grid,
    required bool background,
  }) async {
    final userId = _userId;
    if (userId == null) return null;

    final interviewsToken = _trackToken();
    final appsToken = _trackToken();
    final interviewsRepo = ref.read(interviewsRepositoryProvider);
    final appsRepo = ref.read(applicationsRepositoryProvider);

    List<JobApplicationInterview>? interviewsResult;
    List<JobApplication>? appliedResult;
    Object? interviewsErr;
    Object? appsErr;

    await Future.wait<void>([
      () async {
        try {
          interviewsResult = await interviewsRepo.listInterviewsInRange(
            fromUtc: grid.fromUtc,
            toUtc: grid.toUtc,
            timezone: grid.deviceTimezone,
            cancelToken: interviewsToken,
          );
        } catch (error) {
          if (!_isCancelled(error)) {
            interviewsErr = error;
          }
        } finally {
          _activeTokens.remove(interviewsToken);
        }
      }(),
      () async {
        try {
          appliedResult = await appsRepo.listApplicationsAppliedInRange(
            appliedFromWallClock: grid.appliedFromWallClock,
            appliedToWallClock: grid.appliedToWallClock,
            timezone: grid.deviceTimezone,
            cancelToken: appsToken,
          );
        } catch (error) {
          if (!_isCancelled(error)) {
            appsErr = error;
          }
        } finally {
          _activeTokens.remove(appsToken);
        }
      }(),
    ]);

    if (!_isActive(generation)) return null;

    final firstError = interviewsErr ?? appsErr;
    if (firstError != null ||
        interviewsResult == null ||
        appliedResult == null) {
      if (background && state.hasLoadedCurrentRange) {
        state = state.copyWith(
          isLoadingInitial: false,
          isRefreshing: false,
          error: firstError,
        );
      } else {
        state = state.copyWith(
          eventsByDay: const <CalendarDay, List<CalendarEvent>>{},
          hasLoadedCurrentRange: false,
          isLoadingInitial: false,
          isRefreshing: false,
          error: firstError ?? const UnexpectedApiException('Failed to load.'),
        );
      }
      return firstError;
    }

    final interviews = interviewsResult!;
    final appliedApplications = appliedResult!;

    // Seed ApplicationsCache with every applied application fetched so
    // tapping into ApplicationDetailScreen works immediately even offline.
    final appsCache = ref.read(applicationsCacheProvider);
    final applicationsById = <String, JobApplication>{};
    for (final app in appliedApplications) {
      applicationsById[app.id] = app;
      appsCache.writeDetail(userId: userId, application: app);
    }

    // Resolve parent applications for interviews whose `APPLIED` date fell
    // outside the current month range (e.g., applied in Nov, interview in Dec).
    final missingAppIds = <String>{};
    for (final interview in interviews) {
      if (interview.scheduledAt == null) continue;
      final appId = interview.applicationId;
      if (applicationsById.containsKey(appId)) continue;

      final cachedDetail = appsCache.readDetail(userId, appId);
      if (cachedDetail != null && !appsCache.isDetailEntryStale(cachedDetail)) {
        applicationsById[appId] = cachedDetail.application;
        continue;
      }

      final fromList = appsCache.findApplicationInLists(userId, appId);
      if (fromList != null) {
        applicationsById[appId] = fromList;
        continue;
      }

      missingAppIds.add(appId);
    }

    if (missingAppIds.isNotEmpty) {
      await _resolveMissingApplications(
        generation: generation,
        userId: userId,
        missingIds: missingAppIds.toList(growable: false),
        targetMap: applicationsById,
      );
      if (!_isActive(generation)) return null;
    }

    ref
        .read(calendarCacheProvider)
        .write(
          userId: userId,
          rangeKey: grid.rangeKey,
          interviews: interviews,
          appliedApplications: appliedApplications,
          applicationsById: applicationsById,
        );

    final eventsByDay = buildCalendarEventsByDay(
      interviews: interviews,
      appliedApplications: appliedApplications,
      applicationsById: applicationsById,
      deviceTimezone: grid.deviceTimezone,
    );

    state = state.copyWith(
      eventsByDay: eventsByDay,
      hasLoadedCurrentRange: true,
      isLoadingInitial: false,
      isRefreshing: false,
      clearError: true,
    );
    return null;
  }

  Future<void> _resolveMissingApplications({
    required int generation,
    required String userId,
    required List<String> missingIds,
    required Map<String, JobApplication> targetMap,
  }) async {
    final appsRepo = ref.read(applicationsRepositoryProvider);
    final appsCache = ref.read(applicationsCacheProvider);

    for (var i = 0; i < missingIds.length; i += _maxParentLookupConcurrency) {
      if (!_isActive(generation)) return;
      final end = (i + _maxParentLookupConcurrency).clamp(0, missingIds.length);
      final batch = missingIds.sublist(i, end);

      await Future.wait<void>([
        for (final appId in batch)
          () async {
            final token = _trackToken();
            try {
              final app = await appsRepo.getApplication(
                appId,
                cancelToken: token,
              );
              if (!_isActive(generation)) return;
              appsCache.writeDetail(userId: userId, application: app);
              targetMap[appId] = app;
            } catch (_) {
              // Non-fatal: fall back to localized "Unknown" if an individual
              // parent application cannot be fetched (or was soft-deleted).
            } finally {
              _activeTokens.remove(token);
            }
          }(),
      ]);
    }
  }

  Future<bool> _ensureOnline() async {
    if (ref.read(connectivityProvider) != ConnectivityStatus.offline) {
      return true;
    }
    return ref.read(connectivityProvider.notifier).recheck();
  }

  int _beginRequest() {
    _cancelActive();
    return ++_generation;
  }

  CancelToken _trackToken() {
    final token = CancelToken();
    _activeTokens.add(token);
    return token;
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

  void _cancelActive() {
    for (final token in List<CancelToken>.of(_activeTokens)) {
      if (!token.isCancelled) {
        token.cancel('Superseded by a newer calendar request.');
      }
    }
    _activeTokens.clear();
  }
}

final calendarProvider = NotifierProvider<CalendarNotifier, CalendarState>(
  CalendarNotifier.new,
);

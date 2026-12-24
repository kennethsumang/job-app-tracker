import 'dart:async';

import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/application/applications_list_notifier.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/data/models/status_changelog.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Immutable state for the Application Details screen, coordinating the
/// application record, its interviews, and its status changelog timeline.
class ApplicationDetailState {
  const ApplicationDetailState({
    this.application,
    this.isLoadingApplication = false,
    this.isRefreshing = false,
    this.applicationError,
    this.interviews = const [],
    this.hasLoadedInterviews = false,
    this.isLoadingInterviews = false,
    this.interviewsError,
    this.statusChangelogs = const [],
    this.hasLoadedChangelogs = false,
    this.isLoadingChangelogs = false,
    this.changelogsError,
    this.isUpdatingStatus = false,
    this.isRestoring = false,
    this.isDeleting = false,
    this.pendingInterviewIds = const {},
  });

  final JobApplication? application;
  final bool isLoadingApplication;
  final bool isRefreshing;
  final Object? applicationError;

  final List<JobApplicationInterview> interviews;
  final bool hasLoadedInterviews;
  final bool isLoadingInterviews;
  final Object? interviewsError;

  final List<StatusChangelog> statusChangelogs;
  final bool hasLoadedChangelogs;
  final bool isLoadingChangelogs;
  final Object? changelogsError;

  final bool isUpdatingStatus;
  final bool isRestoring;
  final bool isDeleting;
  final Set<String> pendingInterviewIds;

  bool get isDeleted => application?.isDeleted ?? false;

  ApplicationDetailState copyWith({
    JobApplication? application,
    bool? isLoadingApplication,
    bool? isRefreshing,
    Object? applicationError,
    bool clearApplicationError = false,
    List<JobApplicationInterview>? interviews,
    bool? hasLoadedInterviews,
    bool? isLoadingInterviews,
    Object? interviewsError,
    bool clearInterviewsError = false,
    List<StatusChangelog>? statusChangelogs,
    bool? hasLoadedChangelogs,
    bool? isLoadingChangelogs,
    Object? changelogsError,
    bool clearChangelogsError = false,
    bool? isUpdatingStatus,
    bool? isRestoring,
    bool? isDeleting,
    Set<String>? pendingInterviewIds,
  }) {
    return ApplicationDetailState(
      application: application ?? this.application,
      isLoadingApplication: isLoadingApplication ?? this.isLoadingApplication,
      isRefreshing: isRefreshing ?? this.isRefreshing,
      applicationError: clearApplicationError
          ? null
          : (applicationError ?? this.applicationError),
      interviews: interviews ?? this.interviews,
      hasLoadedInterviews: hasLoadedInterviews ?? this.hasLoadedInterviews,
      isLoadingInterviews: isLoadingInterviews ?? this.isLoadingInterviews,
      interviewsError: clearInterviewsError
          ? null
          : (interviewsError ?? this.interviewsError),
      statusChangelogs: statusChangelogs ?? this.statusChangelogs,
      hasLoadedChangelogs: hasLoadedChangelogs ?? this.hasLoadedChangelogs,
      isLoadingChangelogs: isLoadingChangelogs ?? this.isLoadingChangelogs,
      changelogsError: clearChangelogsError
          ? null
          : (changelogsError ?? this.changelogsError),
      isUpdatingStatus: isUpdatingStatus ?? this.isUpdatingStatus,
      isRestoring: isRestoring ?? this.isRestoring,
      isDeleting: isDeleting ?? this.isDeleting,
      pendingInterviewIds: pendingInterviewIds ?? this.pendingInterviewIds,
    );
  }
}

/// Manages SWR loading, offline auto-recovery, request cancellation, and
/// mutations for a single job application detail screen.
class ApplicationDetailNotifier extends Notifier<ApplicationDetailState> {
  ApplicationDetailNotifier(this.applicationId);

  final String applicationId;

  final List<CancelToken> _activeTokens = <CancelToken>[];
  int _generation = 0;
  String? _userId;

  @override
  ApplicationDetailState build() {
    final userId = ref.watch(
      authNotifierProvider.select(
        (authState) =>
            authState is AuthAuthenticated ? authState.user.id : null,
      ),
    );

    _userId = userId;
    _cancelAllInFlight();
    final generation = ++_generation;

    ref.onDispose(() {
      _generation++;
      _cancelAllInFlight();
    });

    if (userId == null) {
      return const ApplicationDetailState();
    }

    // Automatically recover failed sections when connectivity returns.
    ref.listen<ConnectivityStatus>(connectivityProvider, (previous, next) {
      if (previous == ConnectivityStatus.offline &&
          next != ConnectivityStatus.offline) {
        if (state.applicationError != null && state.application == null) {
          unawaited(retryAll());
        } else {
          if (state.interviewsError != null) {
            unawaited(retryInterviews());
          }
          if (state.changelogsError != null) {
            unawaited(retryStatusChangelogs());
          }
        }
      }
    });

    final cache = ref.read(applicationsCacheProvider);
    final cachedDetail = cache.readDetail(userId, applicationId);
    if (cachedDetail != null) {
      final isDeleted = cachedDetail.application.isDeleted;
      final isStale = cache.isDetailEntryStale(cachedDetail);
      final needsSubResources =
          !isDeleted &&
          (cachedDetail.interviews == null ||
              cachedDetail.statusChangelogs == null);

      if (!isDeleted && (isStale || needsSubResources)) {
        unawaited(
          Future<void>.microtask(
            () => _loadAll(generation: generation, background: true),
          ),
        );
      }

      return ApplicationDetailState(
        application: cachedDetail.application,
        isRefreshing: !isDeleted && (isStale || needsSubResources),
        interviews: cachedDetail.interviews ?? const [],
        hasLoadedInterviews: isDeleted || cachedDetail.interviews != null,
        isLoadingInterviews: !isDeleted && cachedDetail.interviews == null,
        statusChangelogs: cachedDetail.statusChangelogs ?? const [],
        hasLoadedChangelogs: isDeleted || cachedDetail.statusChangelogs != null,
        isLoadingChangelogs:
            !isDeleted && cachedDetail.statusChangelogs == null,
      );
    }

    final listSeed = cache.findApplicationInLists(userId, applicationId);
    if (listSeed != null) {
      if (listSeed.isDeleted) {
        return ApplicationDetailState(
          application: listSeed,
          hasLoadedInterviews: true,
          hasLoadedChangelogs: true,
        );
      }

      unawaited(
        Future<void>.microtask(
          () => _loadAll(generation: generation, background: true),
        ),
      );
      return ApplicationDetailState(
        application: listSeed,
        isRefreshing: true,
        isLoadingInterviews: true,
        isLoadingChangelogs: true,
      );
    }

    unawaited(
      Future<void>.microtask(
        () => _loadAll(generation: generation, background: false),
      ),
    );
    return const ApplicationDetailState(
      isLoadingApplication: true,
      isLoadingInterviews: true,
      isLoadingChangelogs: true,
    );
  }

  /// Hydrates from a route `extra` seed when opening a card whose cache entry
  /// was not yet present (e.g. direct navigation to a soft-deleted card).
  void seedInitialApplication(JobApplication seed) {
    if (seed.id != applicationId) return;
    if (state.application != null) return;

    if (seed.isDeleted) {
      _cancelAllInFlight();
      _generation++;
      state = ApplicationDetailState(
        application: seed,
        hasLoadedInterviews: true,
        hasLoadedChangelogs: true,
      );
      return;
    }

    state = state.copyWith(
      application: seed,
      isLoadingApplication: false,
      isRefreshing: true,
      clearApplicationError: true,
    );
  }

  /// Retries loading all sections after a fatal initial load error.
  Future<void> retryAll() async {
    if (_userId == null) return;
    _cancelAllInFlight();
    final generation = ++_generation;
    state = state.copyWith(
      isLoadingApplication: state.application == null,
      isRefreshing: state.application != null,
      isLoadingInterviews: !state.hasLoadedInterviews,
      isLoadingChangelogs: !state.hasLoadedChangelogs,
      clearApplicationError: true,
      clearInterviewsError: true,
      clearChangelogsError: true,
    );
    await _loadAll(
      generation: generation,
      background: state.application != null,
    );
  }

  /// Pull-to-refresh handler that preserves existing content on failure and
  /// returns the first error so the screen can display a non-destructive SnackBar.
  Future<Object?> refresh() async {
    if (_userId == null) return null;
    if (state.isDeleted) return null;

    _cancelAllInFlight();
    final generation = ++_generation;
    state = state.copyWith(
      isRefreshing: true,
      clearApplicationError: true,
      clearInterviewsError: true,
      clearChangelogsError: true,
    );
    return _loadAll(generation: generation, background: true);
  }

  /// Retries loading only the interviews section.
  Future<void> retryInterviews() async {
    if (_userId == null || state.isDeleted) return;
    final generation = _generation;
    state = state.copyWith(
      isLoadingInterviews: true,
      clearInterviewsError: true,
    );
    await _fetchInterviews(generation: generation, background: false);
  }

  /// Retries loading only the status history timeline section.
  Future<void> retryStatusChangelogs() async {
    if (_userId == null || state.isDeleted) return;
    final generation = _generation;
    state = state.copyWith(
      isLoadingChangelogs: true,
      clearChangelogsError: true,
    );
    await _fetchStatusChangelogs(generation: generation, background: false);
  }

  /// Partially updates the application, synchronizes caches, and refreshes the
  /// applications list.
  Future<JobApplication> updateApplication(
    UpdateApplicationRequest payload,
  ) async {
    final updated = await ref
        .read(applicationsRepositoryProvider)
        .updateApplication(applicationId, payload);
    if (!ref.mounted) return updated;

    final merged =
        updated.appliedAt == null && state.application?.appliedAt != null
        ? updated.copyWith(appliedAt: state.application!.appliedAt)
        : updated;

    state = state.copyWith(application: merged, clearApplicationError: true);
    _writeDetailCache(application: merged);
    _invalidateList();
    ref.read(applicationsRevisionProvider.notifier).bump();
    unawaited(
      _fetchStatusChangelogs(generation: _generation, background: true),
    );
    return merged;
  }

  /// Updates the application's status and reloads both the authoritative
  /// application record (for `appliedAt`) and the status history timeline.
  Future<JobApplication> updateStatus(
    UpdateApplicationStatusRequest payload,
  ) async {
    if (state.isUpdatingStatus) {
      return state.application!;
    }
    state = state.copyWith(isUpdatingStatus: true);
    try {
      final updated = await ref
          .read(applicationsRepositoryProvider)
          .updateApplicationStatus(applicationId, payload);
      if (!ref.mounted) return updated;

      state = state.copyWith(
        application: updated,
        isUpdatingStatus: false,
        clearApplicationError: true,
      );
      _writeDetailCache(application: updated);
      _invalidateList();
      ref.read(applicationsRevisionProvider.notifier).bump();

      // Re-fetch authoritative detail (updates derived `appliedAt`) and timeline.
      final generation = _generation;
      unawaited(_fetchApplication(generation: generation, background: true));
      unawaited(
        _fetchStatusChangelogs(generation: generation, background: true),
      );
      return updated;
    } catch (_) {
      if (ref.mounted) {
        state = state.copyWith(isUpdatingStatus: false);
      }
      rethrow;
    }
  }

  /// Soft-deletes the application and invalidates caches.
  Future<void> softDelete() async {
    if (state.isDeleting) return;
    state = state.copyWith(isDeleting: true);
    try {
      await ref
          .read(applicationsRepositoryProvider)
          .softDeleteApplication(applicationId);
      if (!ref.mounted) return;
      final userId = _userId;
      if (userId != null) {
        ref.read(applicationsCacheProvider).removeDetail(userId, applicationId);
      }
      _invalidateList();
      ref.read(applicationsRevisionProvider.notifier).bump();
      ref.read(interviewsRevisionProvider.notifier).bump();
    } finally {
      if (ref.mounted) {
        state = state.copyWith(isDeleting: false);
      }
    }
  }

  /// Restores a soft-deleted application and loads its interviews & history.
  Future<JobApplication> restore() async {
    if (state.isRestoring) {
      return state.application!;
    }
    state = state.copyWith(isRestoring: true);
    try {
      final restored = await ref
          .read(applicationsRepositoryProvider)
          .restoreApplication(applicationId);
      if (!ref.mounted) return restored;

      state = state.copyWith(
        application: restored,
        isRestoring: false,
        isLoadingInterviews: true,
        isLoadingChangelogs: true,
        clearApplicationError: true,
        clearInterviewsError: true,
        clearChangelogsError: true,
      );
      _writeDetailCache(application: restored);
      _invalidateList();
      ref.read(applicationsRevisionProvider.notifier).bump();
      ref.read(interviewsRevisionProvider.notifier).bump();

      final generation = _generation;
      unawaited(_loadAll(generation: generation, background: true));
      return restored;
    } catch (_) {
      if (ref.mounted) {
        state = state.copyWith(isRestoring: false);
      }
      rethrow;
    }
  }

  /// Permanently deletes the application and all associated records.
  Future<void> permanentDelete() async {
    if (state.isDeleting) return;
    state = state.copyWith(isDeleting: true);
    try {
      await ref
          .read(applicationsRepositoryProvider)
          .permanentDeleteApplication(applicationId);
      if (!ref.mounted) return;
      final userId = _userId;
      if (userId != null) {
        ref.read(applicationsCacheProvider).removeDetail(userId, applicationId);
      }
      _invalidateList();
      ref.read(applicationsRevisionProvider.notifier).bump();
      ref.read(interviewsRevisionProvider.notifier).bump();
    } finally {
      if (ref.mounted) {
        state = state.copyWith(isDeleting: false);
      }
    }
  }

  /// Creates an interview and updates in-memory state & detail cache.
  Future<JobApplicationInterview> createInterview(
    CreateInterviewRequest payload,
  ) async {
    final created = await ref
        .read(interviewsRepositoryProvider)
        .createInterview(applicationId, payload);
    if (!ref.mounted) return created;

    final updatedList = List<JobApplicationInterview>.unmodifiable([
      ...state.interviews,
      created,
    ]);
    state = state.copyWith(
      interviews: updatedList,
      hasLoadedInterviews: true,
      clearInterviewsError: true,
    );
    _writeDetailCache(interviews: updatedList);
    ref.read(interviewsRevisionProvider.notifier).bump();
    return created;
  }

  /// Updates an existing interview and updates in-memory state & detail cache.
  Future<JobApplicationInterview> updateInterview(
    String interviewId,
    UpdateInterviewRequest payload,
  ) async {
    final updated = await ref
        .read(interviewsRepositoryProvider)
        .updateInterview(applicationId, interviewId, payload);
    if (!ref.mounted) return updated;

    final updatedList = List<JobApplicationInterview>.unmodifiable([
      for (final item in state.interviews)
        if (item.id == interviewId) updated else item,
    ]);
    state = state.copyWith(
      interviews: updatedList,
      hasLoadedInterviews: true,
      clearInterviewsError: true,
    );
    _writeDetailCache(interviews: updatedList);
    ref.read(interviewsRevisionProvider.notifier).bump();
    return updated;
  }

  /// Deletes an interview (guarded against duplicate taps per interview ID).
  Future<void> deleteInterview(String interviewId) async {
    if (state.pendingInterviewIds.contains(interviewId)) return;
    _setInterviewPending(interviewId, true);
    try {
      await ref
          .read(interviewsRepositoryProvider)
          .deleteInterview(applicationId, interviewId);
      if (!ref.mounted) return;

      final updatedList = List<JobApplicationInterview>.unmodifiable(
        state.interviews.where((item) => item.id != interviewId),
      );
      state = state.copyWith(
        interviews: updatedList,
        hasLoadedInterviews: true,
        clearInterviewsError: true,
      );
      _writeDetailCache(interviews: updatedList);
      ref.read(interviewsRevisionProvider.notifier).bump();
    } finally {
      if (ref.mounted) {
        _setInterviewPending(interviewId, false);
      }
    }
  }

  Future<Object?> _loadAll({
    required int generation,
    required bool background,
  }) async {
    final results = await Future.wait<Object?>([
      _fetchApplication(generation: generation, background: background),
      _fetchInterviews(generation: generation, background: background),
      _fetchStatusChangelogs(generation: generation, background: background),
    ]);

    if (!_isActive(generation)) return null;
    state = state.copyWith(isRefreshing: false);
    for (final error in results) {
      if (error != null) return error;
    }
    return null;
  }

  Future<Object?> _fetchApplication({
    required int generation,
    required bool background,
  }) async {
    final token = _trackToken();
    try {
      final fetched = await ref
          .read(applicationsRepositoryProvider)
          .getApplication(applicationId, cancelToken: token);

      if (!_isActive(generation)) return null;

      state = state.copyWith(
        application: fetched,
        isLoadingApplication: false,
        clearApplicationError: true,
      );
      _writeDetailCache(application: fetched);
      return null;
    } catch (error) {
      if (_isCancelled(error) || !_isActive(generation)) return null;
      if (background && state.application != null) {
        state = state.copyWith(isLoadingApplication: false);
      } else {
        state = state.copyWith(
          isLoadingApplication: false,
          applicationError: error,
        );
      }
      return error;
    } finally {
      _activeTokens.remove(token);
    }
  }

  Future<Object?> _fetchInterviews({
    required int generation,
    required bool background,
  }) async {
    final token = _trackToken();
    try {
      final fetched = await ref
          .read(interviewsRepositoryProvider)
          .listApplicationInterviews(applicationId, cancelToken: token);

      if (!_isActive(generation)) return null;

      final unmodifiable = List<JobApplicationInterview>.unmodifiable(fetched);
      state = state.copyWith(
        interviews: unmodifiable,
        hasLoadedInterviews: true,
        isLoadingInterviews: false,
        clearInterviewsError: true,
      );
      _writeDetailCache(interviews: unmodifiable);
      return null;
    } catch (error) {
      if (_isCancelled(error) || !_isActive(generation)) return null;
      if (background && state.hasLoadedInterviews) {
        state = state.copyWith(isLoadingInterviews: false);
      } else {
        state = state.copyWith(
          isLoadingInterviews: false,
          interviewsError: error,
        );
      }
      return error;
    } finally {
      _activeTokens.remove(token);
    }
  }

  Future<Object?> _fetchStatusChangelogs({
    required int generation,
    required bool background,
  }) async {
    final token = _trackToken();
    try {
      final fetched = await ref
          .read(applicationsRepositoryProvider)
          .listStatusChangelogs(applicationId, cancelToken: token);

      if (!_isActive(generation)) return null;

      final unmodifiable = List<StatusChangelog>.unmodifiable(fetched);
      state = state.copyWith(
        statusChangelogs: unmodifiable,
        hasLoadedChangelogs: true,
        isLoadingChangelogs: false,
        clearChangelogsError: true,
      );
      _writeDetailCache(statusChangelogs: unmodifiable);
      return null;
    } catch (error) {
      if (_isCancelled(error) || !_isActive(generation)) return null;
      if (background && state.hasLoadedChangelogs) {
        state = state.copyWith(isLoadingChangelogs: false);
      } else {
        state = state.copyWith(
          isLoadingChangelogs: false,
          changelogsError: error,
        );
      }
      return error;
    } finally {
      _activeTokens.remove(token);
    }
  }

  void _writeDetailCache({
    JobApplication? application,
    List<JobApplicationInterview>? interviews,
    List<StatusChangelog>? statusChangelogs,
  }) {
    final userId = _userId;
    final currentApp = application ?? state.application;
    if (userId == null || currentApp == null) return;

    ref
        .read(applicationsCacheProvider)
        .writeDetail(
          userId: userId,
          application: currentApp,
          interviews:
              interviews ??
              (state.hasLoadedInterviews ? state.interviews : null),
          statusChangelogs:
              statusChangelogs ??
              (state.hasLoadedChangelogs ? state.statusChangelogs : null),
        );
  }

  void _invalidateList() {
    ref.read(applicationsCacheProvider).clearLists();
    unawaited(ref.read(applicationsListProvider.notifier).refresh());
  }

  void _setInterviewPending(String interviewId, bool pending) {
    final next = Set<String>.from(state.pendingInterviewIds);
    if (pending) {
      next.add(interviewId);
    } else {
      next.remove(interviewId);
    }
    state = state.copyWith(pendingInterviewIds: Set.unmodifiable(next));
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

  void _cancelAllInFlight() {
    for (final token in List<CancelToken>.of(_activeTokens)) {
      if (!token.isCancelled) {
        token.cancel('Superseded by a newer application detail request.');
      }
    }
    _activeTokens.clear();
  }
}

final applicationDetailProvider = NotifierProvider.autoDispose
    .family<ApplicationDetailNotifier, ApplicationDetailState, String>(
      ApplicationDetailNotifier.new,
    );

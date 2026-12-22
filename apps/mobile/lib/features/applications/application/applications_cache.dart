import 'dart:collection';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/data/models/status_changelog.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Injectable clock for deterministic TTL testing.
final applicationsClockProvider = Provider<DateTime Function()>(
  (ref) => DateTime.now,
);

/// Snapshot of a paginated list cached strictly in memory.
class CachedApplicationsEntry {
  CachedApplicationsEntry({
    required this.userId,
    required List<JobApplication> items,
    required this.totalCount,
    required this.loadedPage,
    required this.lastPageFetchedCount,
    required this.fetchedAt,
  }) : items = List.unmodifiable(items);

  final String userId;
  final List<JobApplication> items;
  final int totalCount;
  final int loadedPage;
  final int lastPageFetchedCount;
  final DateTime fetchedAt;

  bool isStale(DateTime now, Duration ttl) => now.difference(fetchedAt) >= ttl;
}

/// Snapshot of a single application's detail, interviews, and status history
/// cached strictly in memory.
class CachedApplicationDetailEntry {
  CachedApplicationDetailEntry({
    required this.userId,
    required this.application,
    List<JobApplicationInterview>? interviews,
    List<StatusChangelog>? statusChangelogs,
    required this.fetchedAt,
  }) : interviews = interviews == null ? null : List.unmodifiable(interviews),
       statusChangelogs = statusChangelogs == null
           ? null
           : List.unmodifiable(statusChangelogs);

  final String userId;
  final JobApplication application;
  final List<JobApplicationInterview>? interviews;
  final List<StatusChangelog>? statusChangelogs;
  final DateTime fetchedAt;

  bool isStale(DateTime now, Duration ttl) => now.difference(fetchedAt) >= ttl;
}

/// User-scoped, bounded in-memory SWR cache honoring the API's
/// `Cache-Control: private, no-store` directive (zero disk persistence of
/// personal career data).
class ApplicationsCache {
  ApplicationsCache({
    this.staleTime = const Duration(seconds: 60),
    this.maxEntries = 20,
    this.maxDetailEntries = 20,
    DateTime Function()? clock,
  }) : _clock = clock ?? DateTime.now;

  final Duration staleTime;
  final int maxEntries;
  final int maxDetailEntries;
  final DateTime Function() _clock;

  final LinkedHashMap<String, CachedApplicationsEntry> _entries =
      LinkedHashMap<String, CachedApplicationsEntry>();

  final LinkedHashMap<String, CachedApplicationDetailEntry> _detailEntries =
      LinkedHashMap<String, CachedApplicationDetailEntry>();

  int get length => _entries.length;
  int get detailLength => _detailEntries.length;

  /// Returns the cached entry for `(userId, filters)` if present, promoting
  /// it to most-recently-used.
  CachedApplicationsEntry? read(String userId, ApplicationFilters filters) {
    final key = _composeKey(userId, filters);
    final entry = _entries.remove(key);
    if (entry == null || entry.userId != userId) {
      return null;
    }
    _entries[key] = entry;
    return entry;
  }

  /// Stores a snapshot for `(userId, filters)` and evicts the least-recently
  /// used entry if capacity is exceeded.
  void write({
    required String userId,
    required ApplicationFilters filters,
    required List<JobApplication> items,
    required int totalCount,
    required int loadedPage,
    required int lastPageFetchedCount,
  }) {
    final key = _composeKey(userId, filters);
    _entries.remove(key);
    _entries[key] = CachedApplicationsEntry(
      userId: userId,
      items: items,
      totalCount: totalCount,
      loadedPage: loadedPage,
      lastPageFetchedCount: lastPageFetchedCount,
      fetchedAt: _clock(),
    );

    while (_entries.length > maxEntries) {
      _entries.remove(_entries.keys.first);
    }
  }

  /// Returns the cached detail entry for `(userId, applicationId)` if present,
  /// promoting it to most-recently-used.
  CachedApplicationDetailEntry? readDetail(
    String userId,
    String applicationId,
  ) {
    final key = _composeDetailKey(userId, applicationId);
    final entry = _detailEntries.remove(key);
    if (entry == null || entry.userId != userId) {
      return null;
    }
    _detailEntries[key] = entry;
    return entry;
  }

  /// Stores a detail snapshot for `(userId, application.id)` and evicts the
  /// least-recently used entry if capacity is exceeded.
  void writeDetail({
    required String userId,
    required JobApplication application,
    List<JobApplicationInterview>? interviews,
    List<StatusChangelog>? statusChangelogs,
  }) {
    final key = _composeDetailKey(userId, application.id);
    final existing = _detailEntries.remove(key);
    _detailEntries[key] = CachedApplicationDetailEntry(
      userId: userId,
      application: application,
      interviews: interviews ?? existing?.interviews,
      statusChangelogs: statusChangelogs ?? existing?.statusChangelogs,
      fetchedAt: _clock(),
    );

    while (_detailEntries.length > maxDetailEntries) {
      _detailEntries.remove(_detailEntries.keys.first);
    }
  }

  /// Removes a single application detail snapshot.
  void removeDetail(String userId, String applicationId) {
    _detailEntries.remove(_composeDetailKey(userId, applicationId));
  }

  /// Looks up [applicationId] across any cached list pages for [userId] so
  /// navigating from the list works immediately even without connectivity.
  JobApplication? findApplicationInLists(String userId, String applicationId) {
    for (final entry in _entries.values) {
      if (entry.userId != userId) continue;
      for (final item in entry.items) {
        if (item.id == applicationId) {
          return item;
        }
      }
    }
    return null;
  }

  /// Removes only cached list pages (used when detail mutations invalidate
  /// paginated lists while keeping the freshly updated detail snapshot).
  void clearLists() {
    _entries.clear();
  }

  /// Removes all cached list and detail entries (used after mutations or logout).
  void clear() {
    _entries.clear();
    _detailEntries.clear();
  }

  bool isEntryStale(CachedApplicationsEntry entry) {
    return entry.isStale(_clock(), staleTime);
  }

  bool isDetailEntryStale(CachedApplicationDetailEntry entry) {
    return entry.isStale(_clock(), staleTime);
  }

  String _composeKey(String userId, ApplicationFilters filters) {
    return '$userId::${filters.cacheKey}';
  }

  String _composeDetailKey(String userId, String applicationId) {
    return '$userId::detail::$applicationId';
  }
}

/// Provides an [ApplicationsCache] automatically scoped to the active user and
/// synchronously wiped on sign-out, 401 session expiry, or account switch.
final applicationsCacheProvider = Provider<ApplicationsCache>((ref) {
  ref.watch(
    authNotifierProvider.select(
      (authState) => authState is AuthAuthenticated ? authState.user.id : null,
    ),
  );
  final clock = ref.watch(applicationsClockProvider);
  final cache = ApplicationsCache(clock: clock);
  ref.onDispose(cache.clear);
  return cache;
});

/// Lightweight monotonic counter used for cross-feature cache invalidation
/// without introducing circular dependencies between feature notifiers.
class RevisionNotifier extends Notifier<int> {
  @override
  int build() {
    ref.watch(
      authNotifierProvider.select(
        (authState) =>
            authState is AuthAuthenticated ? authState.user.id : null,
      ),
    );
    return 0;
  }

  void bump() {
    state++;
  }
}

/// Incremented whenever any job application is created, updated,
/// status-changed, soft-deleted, restored, or permanently deleted.
final applicationsRevisionProvider = NotifierProvider<RevisionNotifier, int>(
  RevisionNotifier.new,
);

/// Incremented whenever an interview is created, updated, or deleted, or when
/// a parent application is soft-deleted, restored, or permanently deleted.
final interviewsRevisionProvider = NotifierProvider<RevisionNotifier, int>(
  RevisionNotifier.new,
);

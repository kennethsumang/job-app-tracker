import 'dart:collection';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Immutable in-memory snapshot of the interviews, applied applications, and
/// resolved parent applications for a single visible calendar range.
class CachedCalendarRangeEntry {
  CachedCalendarRangeEntry({
    required this.userId,
    required this.rangeKey,
    required List<JobApplicationInterview> interviews,
    required List<JobApplication> appliedApplications,
    required Map<String, JobApplication> applicationsById,
    required this.fetchedAt,
  }) : interviews = List.unmodifiable(interviews),
       appliedApplications = List.unmodifiable(appliedApplications),
       applicationsById = Map.unmodifiable(applicationsById);

  final String userId;
  final String rangeKey;
  final List<JobApplicationInterview> interviews;
  final List<JobApplication> appliedApplications;
  final Map<String, JobApplication> applicationsById;
  final DateTime fetchedAt;

  bool isStale(DateTime now, Duration ttl) => now.difference(fetchedAt) >= ttl;
}

/// User-scoped, bounded in-memory LRU SWR cache for Calendar ranges.
///
/// Honors the API's `Cache-Control: private, no-store` directive by never
/// persisting interview details, locations, notes, or employer data to disk.
class CalendarCache {
  CalendarCache({
    this.staleTime = const Duration(seconds: 60),
    this.maxEntries = 12,
    DateTime Function()? clock,
  }) : _clock = clock ?? DateTime.now;

  final Duration staleTime;
  final int maxEntries;
  final DateTime Function() _clock;

  final LinkedHashMap<String, CachedCalendarRangeEntry> _entries =
      LinkedHashMap<String, CachedCalendarRangeEntry>();

  int get length => _entries.length;

  DateTime now() => _clock();

  /// Returns the cached entry for `(userId, rangeKey)` if present, promoting it
  /// to most-recently-used.
  CachedCalendarRangeEntry? read(String userId, String rangeKey) {
    final key = _composeKey(userId, rangeKey);
    final entry = _entries.remove(key);
    if (entry == null || entry.userId != userId) {
      return null;
    }
    _entries[key] = entry;
    return entry;
  }

  /// Writes a range snapshot and evicts the least-recently used range if
  /// capacity exceeds [maxEntries].
  void write({
    required String userId,
    required String rangeKey,
    required List<JobApplicationInterview> interviews,
    required List<JobApplication> appliedApplications,
    required Map<String, JobApplication> applicationsById,
  }) {
    final key = _composeKey(userId, rangeKey);
    _entries.remove(key);
    _entries[key] = CachedCalendarRangeEntry(
      userId: userId,
      rangeKey: rangeKey,
      interviews: interviews,
      appliedApplications: appliedApplications,
      applicationsById: applicationsById,
      fetchedAt: _clock(),
    );

    while (_entries.length > maxEntries) {
      _entries.remove(_entries.keys.first);
    }
  }

  bool isStale(CachedCalendarRangeEntry entry) {
    return entry.isStale(_clock(), staleTime);
  }

  void clear() {
    _entries.clear();
  }

  String _composeKey(String userId, String rangeKey) => '$userId::$rangeKey';
}

/// Provides a [CalendarCache] automatically scoped to the active user and
/// synchronously wiped on sign-out, 401 session expiry, or account switch.
final calendarCacheProvider = Provider<CalendarCache>((ref) {
  ref.watch(
    authNotifierProvider.select(
      (authState) => authState is AuthAuthenticated ? authState.user.id : null,
    ),
  );
  final clock = ref.watch(applicationsClockProvider);
  final cache = CalendarCache(clock: clock);
  ref.onDispose(cache.clear);
  return cache;
});

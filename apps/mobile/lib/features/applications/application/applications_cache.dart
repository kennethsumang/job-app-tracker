import 'dart:collection';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';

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

/// User-scoped, bounded in-memory SWR cache honoring the API's
/// `Cache-Control: private, no-store` directive (zero disk persistence of
/// personal career data).
class ApplicationsCache {
  ApplicationsCache({
    this.staleTime = const Duration(seconds: 60),
    this.maxEntries = 20,
    DateTime Function()? clock,
  }) : _clock = clock ?? DateTime.now;

  final Duration staleTime;
  final int maxEntries;
  final DateTime Function() _clock;

  final LinkedHashMap<String, CachedApplicationsEntry> _entries =
      LinkedHashMap<String, CachedApplicationsEntry>();

  int get length => _entries.length;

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

  /// Removes all cached entries (used after mutations or logout).
  void clear() {
    _entries.clear();
  }

  bool isEntryStale(CachedApplicationsEntry entry) {
    return entry.isStale(_clock(), staleTime);
  }

  String _composeKey(String userId, ApplicationFilters filters) {
    return '$userId::${filters.cacheKey}';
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

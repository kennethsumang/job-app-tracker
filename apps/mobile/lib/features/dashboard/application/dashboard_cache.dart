import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// In-memory snapshot of the Dashboard's aggregate application counts.
class CachedDashboardCounts {
  const CachedDashboardCounts({
    required this.userId,
    required this.totalCount,
    required this.inProgressCount,
    required this.fetchedAt,
  });

  final String userId;
  final int totalCount;
  final int inProgressCount;
  final DateTime fetchedAt;

  bool isStale(DateTime now, Duration ttl) => now.difference(fetchedAt) >= ttl;
}

/// In-memory snapshot of the Dashboard's nearest upcoming interview and its
/// resolved parent application.
class CachedUpcomingInterview {
  const CachedUpcomingInterview({
    required this.userId,
    required this.interview,
    required this.application,
    required this.timezone,
    required this.fromMinuteUtc,
    required this.fetchedAt,
  });

  final String userId;
  final JobApplicationInterview? interview;
  final JobApplication? application;
  final String timezone;
  final DateTime fromMinuteUtc;
  final DateTime fetchedAt;

  bool isStale(
    DateTime now,
    Duration ttl, {
    required String currentTimezone,
  }) {
    if (now.difference(fetchedAt) >= ttl) return true;
    if (timezone != currentTimezone) return true;
    final scheduledAt = interview?.scheduledAt;
    if (scheduledAt != null &&
        scheduledAt.toUtc().isBefore(DateFormatter.truncateToMinuteUtc(now))) {
      return true;
    }
    return false;
  }
}

/// User-scoped, strictly in-memory SWR cache for the Dashboard.
///
/// Honors the API's `Cache-Control: private, no-store` directive by never
/// persisting counts, interview timestamps, or employer data to disk.
class DashboardCache {
  DashboardCache({
    this.countsStaleTime = const Duration(seconds: 60),
    this.upcomingInterviewStaleTime = const Duration(seconds: 30),
    DateTime Function()? clock,
  }) : _clock = clock ?? DateTime.now;

  final Duration countsStaleTime;
  final Duration upcomingInterviewStaleTime;
  final DateTime Function() _clock;

  CachedDashboardCounts? _counts;
  CachedUpcomingInterview? _upcomingInterview;

  DateTime now() => _clock();

  CachedDashboardCounts? readCounts(String userId) {
    final entry = _counts;
    if (entry == null || entry.userId != userId) return null;
    return entry;
  }

  void writeCounts({
    required String userId,
    required int totalCount,
    required int inProgressCount,
  }) {
    _counts = CachedDashboardCounts(
      userId: userId,
      totalCount: totalCount,
      inProgressCount: inProgressCount,
      fetchedAt: _clock(),
    );
  }

  void clearCounts() {
    _counts = null;
  }

  bool isCountsStale(CachedDashboardCounts entry) {
    return entry.isStale(_clock(), countsStaleTime);
  }

  CachedUpcomingInterview? readUpcomingInterview(String userId) {
    final entry = _upcomingInterview;
    if (entry == null || entry.userId != userId) return null;
    return entry;
  }

  void writeUpcomingInterview({
    required String userId,
    required JobApplicationInterview? interview,
    required JobApplication? application,
    required String timezone,
    required DateTime fromMinuteUtc,
  }) {
    _upcomingInterview = CachedUpcomingInterview(
      userId: userId,
      interview: interview,
      application: application,
      timezone: timezone,
      fromMinuteUtc: fromMinuteUtc,
      fetchedAt: _clock(),
    );
  }

  void clearUpcomingInterview() {
    _upcomingInterview = null;
  }

  bool isUpcomingInterviewStale(
    CachedUpcomingInterview entry, {
    required String currentTimezone,
  }) {
    return entry.isStale(
      _clock(),
      upcomingInterviewStaleTime,
      currentTimezone: currentTimezone,
    );
  }

  void clear() {
    _counts = null;
    _upcomingInterview = null;
  }
}

/// Provides a [DashboardCache] automatically scoped to the active user and
/// synchronously wiped on sign-out, 401 session expiry, or account switch.
final dashboardCacheProvider = Provider<DashboardCache>((ref) {
  ref.watch(
    authNotifierProvider.select(
      (authState) => authState is AuthAuthenticated ? authState.user.id : null,
    ),
  );
  final clock = ref.watch(applicationsClockProvider);
  final cache = DashboardCache(clock: clock);
  ref.onDispose(cache.clear);
  return cache;
});

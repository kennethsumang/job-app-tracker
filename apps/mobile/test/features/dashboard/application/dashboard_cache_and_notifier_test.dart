import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/dashboard/application/dashboard_cache.dart';
import 'package:mobile/features/dashboard/application/dashboard_notifier.dart';
import 'package:mobile/features/dashboard/data/dashboard_constants.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';
import 'package:mocktail/mocktail.dart';

class _MockApplicationsRepository extends Mock
    implements ApplicationsRepository {}

class _MockInterviewsRepository extends Mock implements InterviewsRepository {}

class _ControllableAuthNotifier extends AuthNotifier {
  _ControllableAuthNotifier(this._initial);

  final AuthState _initial;

  @override
  AuthState build() => _initial;

  void setAuth(AuthState next) => state = next;
}

class _ControllableTimezoneNotifier extends DeviceTimezoneNotifier {
  _ControllableTimezoneNotifier(this._initial);

  final String _initial;

  @override
  String build() => _initial;

  void setTimezone(String next) => state = next;
}

JobApplication _sampleApp({
  String id = 'app-1',
  String company = 'Globex',
  String position = 'Staff Engineer',
}) {
  final ts = DateTime.utc(2026, 12, 1, 9);
  return JobApplication(
    id: id,
    userId: 'user-1',
    companyName: company,
    positionTitle: position,
    status: ApplicationStatus.interview,
    createdAt: ts,
    updatedAt: ts,
  );
}

JobApplicationInterview _sampleInterview({
  String id = 'int-1',
  String applicationId = 'app-1',
  DateTime? scheduledAt,
}) {
  return JobApplicationInterview(
    id: id,
    applicationId: applicationId,
    type: InterviewType.technical,
    scheduledAt: scheduledAt ?? DateTime.utc(2026, 12, 22, 15, 0),
    timezone: 'America/New_York',
    createdAt: DateTime.utc(2026, 12, 1, 9),
  );
}

void main() {
  late _MockApplicationsRepository mockAppsRepo;
  late _MockInterviewsRepository mockInterviewsRepo;
  late StreamController<List<ConnectivityResult>> connectivityController;
  late bool isInternetReachable;
  late DateTime fakeNow;

  const user1 = AuthUser(
    id: 'user-1',
    email: 'ada@example.com',
    name: 'Ada',
    emailVerified: true,
  );
  const user2 = AuthUser(
    id: 'user-2',
    email: 'grace@example.com',
    name: 'Grace',
    emailVerified: true,
  );

  setUpAll(() {
    DateFormatter.initialize();
    registerFallbackValue(const ApplicationFilters());
    registerFallbackValue(CancelToken());
  });

  setUp(() {
    mockAppsRepo = _MockApplicationsRepository();
    mockInterviewsRepo = _MockInterviewsRepository();
    connectivityController =
        StreamController<List<ConnectivityResult>>.broadcast();
    isInternetReachable = true;
    fakeNow = DateTime.utc(2026, 12, 22, 10, 0, 30);
  });

  tearDown(() async {
    await connectivityController.close();
  });

  ProviderContainer createContainer({
    AuthState initialAuth = const AuthAuthenticated(user1),
    String initialTimezone = 'Asia/Manila',
  }) {
    final container = ProviderContainer(
      overrides: [
        applicationsClockProvider.overrideWithValue(() => fakeNow),
        applicationsRepositoryProvider.overrideWithValue(mockAppsRepo),
        interviewsRepositoryProvider.overrideWithValue(mockInterviewsRepo),
        connectivityChangesProvider.overrideWithValue(
          connectivityController.stream,
        ),
        internetReachabilityCheckProvider.overrideWithValue(
          () async => isInternetReachable,
        ),
        authNotifierProvider.overrideWith(
          () => _ControllableAuthNotifier(initialAuth),
        ),
        deviceTimezoneNotifierProvider.overrideWith(
          () => _ControllableTimezoneNotifier(initialTimezone),
        ),
      ],
    );
    addTearDown(container.dispose);
    return container;
  }

  Future<void> flush() async {
    await Future<void>.delayed(Duration.zero);
    await Future<void>.delayed(Duration.zero);
    await Future<void>.delayed(Duration.zero);
  }

  group('DashboardCache', () {
    test('enforces dual TTLs, timezone mismatch, and past interview staleness', () {
      final cache = DashboardCache(clock: () => fakeNow);

      cache.writeCounts(userId: 'user-1', totalCount: 5, inProgressCount: 2);
      cache.writeUpcomingInterview(
        userId: 'user-1',
        interview: _sampleInterview(
          scheduledAt: DateTime.utc(2026, 12, 22, 10, 10),
        ),
        application: _sampleApp(),
        timezone: 'Asia/Manila',
        fromMinuteUtc: DateTime.utc(2026, 12, 22, 10, 0),
      );

      // Fresh immediately.
      expect(cache.isCountsStale(cache.readCounts('user-1')!), isFalse);
      expect(
        cache.isUpcomingInterviewStale(
          cache.readUpcomingInterview('user-1')!,
          currentTimezone: 'Asia/Manila',
        ),
        isFalse,
      );

      // Timezone mismatch makes upcoming interview immediately stale.
      expect(
        cache.isUpcomingInterviewStale(
          cache.readUpcomingInterview('user-1')!,
          currentTimezone: 'America/New_York',
        ),
        isTrue,
      );

      // After 31 seconds: interview is stale, counts are still fresh.
      fakeNow = fakeNow.add(const Duration(seconds: 31));
      expect(cache.isCountsStale(cache.readCounts('user-1')!), isFalse);
      expect(
        cache.isUpcomingInterviewStale(
          cache.readUpcomingInterview('user-1')!,
          currentTimezone: 'Asia/Manila',
        ),
        isTrue,
      );

      // After 61 seconds: counts are also stale.
      fakeNow = fakeNow.add(const Duration(seconds: 30));
      expect(cache.isCountsStale(cache.readCounts('user-1')!), isTrue);

      // Even if rewritten freshly, a past interview is immediately stale.
      fakeNow = DateTime.utc(2026, 12, 22, 12, 0);
      cache.writeUpcomingInterview(
        userId: 'user-1',
        interview: _sampleInterview(
          scheduledAt: DateTime.utc(2026, 12, 22, 11, 59),
        ),
        application: _sampleApp(),
        timezone: 'Asia/Manila',
        fromMinuteUtc: DateTime.utc(2026, 12, 22, 12, 0),
      );
      expect(
        cache.isUpcomingInterviewStale(
          cache.readUpcomingInterview('user-1')!,
          currentTimezone: 'Asia/Manila',
        ),
        isTrue,
      );

      // Scoped by user ID.
      expect(cache.readCounts('user-2'), isNull);
      expect(cache.readUpcomingInterview('user-2'), isNull);
    });
  });

  group('DashboardNotifier', () {
    test(
      'reuses fresh ApplicationsCache detail without redundant GET /applications/:id',
      () async {
        final container = createContainer();
        container
            .read(applicationsCacheProvider)
            .writeDetail(userId: 'user-1', application: _sampleApp());

        when(
          () => mockAppsRepo.getApplicationsCount(
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => 4);
        when(
          () => mockAppsRepo.getApplicationsCount(
            filters: kInProgressFilters,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => 2);
        when(
          () => mockInterviewsRepo.listUpcomingInterviews(
            from: DateTime.utc(2026, 12, 22, 10, 0),
            timezone: 'Asia/Manila',
            top: 1,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [_sampleInterview()]);

        final sub = container.listen(dashboardProvider, (_, _) {});
        addTearDown(sub.close);
        await flush();

        final state = container.read(dashboardProvider);
        expect(state.totalCount, 4);
        expect(state.inProgressCount, 2);
        expect(state.hasUpcomingInterview, isTrue);
        expect(state.upcomingApplication?.companyName, 'Globex');

        verifyNever(
          () => mockAppsRepo.getApplication(
            any(),
            cancelToken: any(named: 'cancelToken'),
          ),
        );
      },
    );

    test(
      'invalidates counts and interview independently on revision bumps',
      () async {
        var total = 3;
        var interviews = <JobApplicationInterview>[_sampleInterview()];
        when(
          () => mockAppsRepo.getApplicationsCount(
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => total);
        when(
          () => mockAppsRepo.getApplicationsCount(
            filters: kInProgressFilters,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => 2);
        when(
          () => mockInterviewsRepo.listUpcomingInterviews(
            from: any(named: 'from'),
            timezone: any(named: 'timezone'),
            top: 1,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => interviews);
        when(
          () => mockAppsRepo.getApplication(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => _sampleApp());

        final container = createContainer();
        final sub = container.listen(dashboardProvider, (_, _) {});
        addTearDown(sub.close);
        await flush();

        expect(container.read(dashboardProvider).totalCount, 3);
        expect(container.read(dashboardProvider).hasUpcomingInterview, isTrue);

        // Application mutation bumps counts.
        total = 5;
        container.read(applicationsRevisionProvider.notifier).bump();
        await flush();
        expect(container.read(dashboardProvider).totalCount, 5);

        // Interview deletion clears upcoming interview.
        interviews = const [];
        container.read(interviewsRevisionProvider.notifier).bump();
        await flush();
        expect(container.read(dashboardProvider).hasUpcomingInterview, isFalse);
      },
    );

    test('wipes cache synchronously on sign-out and account switch', () async {
      when(
        () => mockAppsRepo.getApplicationsCount(
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => 10);
      when(
        () => mockAppsRepo.getApplicationsCount(
          filters: kInProgressFilters,
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => 6);
      when(
        () => mockInterviewsRepo.listUpcomingInterviews(
          from: any(named: 'from'),
          timezone: any(named: 'timezone'),
          top: 1,
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => const []);

      final container = createContainer();
      final sub = container.listen(dashboardProvider, (_, _) {});
      addTearDown(sub.close);
      await flush();

      expect(
        container.read(dashboardCacheProvider).readCounts('user-1')?.totalCount,
        10,
      );

      final authNotifier =
          container.read(authNotifierProvider.notifier)
              as _ControllableAuthNotifier;
      authNotifier.setAuth(const AuthUnauthenticated());
      await flush();

      expect(container.read(dashboardCacheProvider).readCounts('user-1'), isNull);
      expect(container.read(dashboardProvider).totalCount, isNull);

      authNotifier.setAuth(const AuthAuthenticated(user2));
      await flush();
      expect(container.read(dashboardCacheProvider).readCounts('user-1'), isNull);
    });

    test(
      'fails fast when offline on refresh and auto-recovers on reconnect',
      () async {
        isInternetReachable = false;
        when(
          () => mockAppsRepo.getApplicationsCount(
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenThrow(const NetworkUnavailableException());
        when(
          () => mockAppsRepo.getApplicationsCount(
            filters: kInProgressFilters,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenThrow(const NetworkUnavailableException());
        when(
          () => mockInterviewsRepo.listUpcomingInterviews(
            from: any(named: 'from'),
            timezone: any(named: 'timezone'),
            top: 1,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenThrow(const NetworkUnavailableException());

        final container = createContainer();
        final sub = container.listen(dashboardProvider, (_, _) {});
        addTearDown(sub.close);
        await flush();

        expect(container.read(dashboardProvider).hasCountsErrorWithoutData, isTrue);

        // Refresh while still offline fails fast without hitting repositories again.
        clearInteractions(mockAppsRepo);
        final err = await container.read(dashboardProvider.notifier).refresh();
        expect(err, isA<NetworkUnavailableException>());
        verifyNever(
          () => mockAppsRepo.getApplicationsCount(
            filters: any(named: 'filters'),
            cancelToken: any(named: 'cancelToken'),
          ),
        );

        // Reconnect triggers automatic recovery.
        isInternetReachable = true;
        when(
          () => mockAppsRepo.getApplicationsCount(
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => 7);
        when(
          () => mockAppsRepo.getApplicationsCount(
            filters: kInProgressFilters,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => 3);
        when(
          () => mockInterviewsRepo.listUpcomingInterviews(
            from: any(named: 'from'),
            timezone: any(named: 'timezone'),
            top: 1,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => const []);

        connectivityController.add([ConnectivityResult.wifi]);
        await flush();

        final recovered = container.read(dashboardProvider);
        expect(recovered.totalCount, 7);
        expect(recovered.inProgressCount, 3);
        expect(recovered.hasCountsErrorWithoutData, isFalse);
      },
    );

    test(
      're-queries upcoming interview when deviceTimezone changes without losing counts',
      () async {
        when(
          () => mockAppsRepo.getApplicationsCount(
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => 4);
        when(
          () => mockAppsRepo.getApplicationsCount(
            filters: kInProgressFilters,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => 1);
        when(
          () => mockInterviewsRepo.listUpcomingInterviews(
            from: any(named: 'from'),
            timezone: any(named: 'timezone'),
            top: 1,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => const []);

        final container = createContainer(initialTimezone: 'Asia/Manila');
        final sub = container.listen(dashboardProvider, (_, _) {});
        addTearDown(sub.close);
        await flush();

        clearInteractions(mockAppsRepo);
        clearInteractions(mockInterviewsRepo);

        final tzNotifier =
            container.read(deviceTimezoneNotifierProvider.notifier)
                as _ControllableTimezoneNotifier;
        tzNotifier.setTimezone('America/New_York');
        await flush();

        verify(
          () => mockInterviewsRepo.listUpcomingInterviews(
            from: any(named: 'from'),
            timezone: 'America/New_York',
            top: 1,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).called(1);
        // Counts remain warm from cache.
        verifyNever(
          () => mockAppsRepo.getApplicationsCount(
            filters: any(named: 'filters'),
            cancelToken: any(named: 'cancelToken'),
          ),
        );
        expect(container.read(dashboardProvider).totalCount, 4);
      },
    );
  });
}

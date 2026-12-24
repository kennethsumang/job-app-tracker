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
import 'package:mobile/features/calendar/application/calendar_cache.dart';
import 'package:mobile/features/calendar/application/calendar_notifier.dart';
import 'package:mobile/features/calendar/data/models/calendar_models.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';
import 'package:mocktail/mocktail.dart';

class _MockApplicationsRepository extends Mock
    implements ApplicationsRepository {}

class _MockInterviewsRepository extends Mock implements InterviewsRepository {}

class _FakeAuthNotifier extends AuthNotifier {
  _FakeAuthNotifier(this._initial);

  final AuthState _initial;

  @override
  AuthState build() => _initial;

  void setAuthState(AuthState next) {
    state = next;
  }
}

class _FakeDeviceTimezoneNotifier extends DeviceTimezoneNotifier {
  _FakeDeviceTimezoneNotifier(this._initial);

  final String _initial;

  @override
  String build() => _initial;

  void setTimezone(String next) {
    state = next;
  }
}

JobApplication _sampleApp({
  required String id,
  String company = 'Globex',
  String position = 'Staff Engineer',
  DateTime? appliedAt,
}) {
  final ts = DateTime.utc(2026, 12, 1, 9);
  return JobApplication(
    id: id,
    userId: 'user-1',
    companyName: company,
    positionTitle: position,
    status: ApplicationStatus.interview,
    appliedAt: appliedAt,
    createdAt: ts,
    updatedAt: ts,
  );
}

JobApplicationInterview _sampleInterview({
  required String id,
  required String applicationId,
  DateTime? scheduledAt,
  String? timezone = 'UTC',
}) {
  return JobApplicationInterview(
    id: id,
    applicationId: applicationId,
    type: InterviewType.technical,
    scheduledAt: scheduledAt ?? DateTime.utc(2026, 12, 15, 16, 0),
    timezone: timezone,
    location: 'Google Meet',
    createdAt: DateTime.utc(2026, 12, 1, 9),
  );
}

void main() {
  const userA = AuthUser(
    id: 'user-a',
    email: 'a@example.com',
    name: 'Alice',
    emailVerified: true,
    defaultCurrency: 'USD',
  );
  const userB = AuthUser(
    id: 'user-b',
    email: 'b@example.com',
    name: 'Bob',
    emailVerified: true,
    defaultCurrency: 'USD',
  );

  setUpAll(() {
    DateFormatter.initialize();
    registerFallbackValue(CancelToken());
  });

  group('CalendarCache', () {
    test('enforces LRU capacity, user isolation, and 60s TTL staleness', () {
      var now = DateTime.utc(2026, 12, 24, 10, 0, 0);
      final cache = CalendarCache(
        staleTime: const Duration(seconds: 60),
        maxEntries: 2,
        clock: () => now,
      );

      cache.write(
        userId: 'user-a',
        rangeKey: 'r1',
        interviews: const [],
        appliedApplications: const [],
        applicationsById: const {},
      );
      cache.write(
        userId: 'user-a',
        rangeKey: 'r2',
        interviews: const [],
        appliedApplications: const [],
        applicationsById: const {},
      );
      // Touch r1 so r2 becomes least-recently used.
      expect(cache.read('user-a', 'r1'), isNotNull);
      // User B cannot read User A's range.
      expect(cache.read('user-b', 'r1'), isNull);

      cache.write(
        userId: 'user-a',
        rangeKey: 'r3',
        interviews: const [],
        appliedApplications: const [],
        applicationsById: const {},
      );
      expect(cache.length, 2);
      expect(cache.read('user-a', 'r2'), isNull);
      final entry = cache.read('user-a', 'r1')!;
      expect(cache.isStale(entry), isFalse);

      now = now.add(const Duration(seconds: 60));
      expect(cache.isStale(entry), isTrue);
    });
  });

  group('CalendarNotifier', () {
    late _MockApplicationsRepository mockAppsRepo;
    late _MockInterviewsRepository mockInterviewsRepo;
    late StreamController<List<ConnectivityResult>> connectivityController;
    late bool isOnline;
    late DateTime nowUtc;
    late _FakeAuthNotifier authNotifier;
    late _FakeDeviceTimezoneNotifier tzNotifier;

    ProviderContainer createContainer() {
      return ProviderContainer(
        overrides: [
          applicationsRepositoryProvider.overrideWithValue(mockAppsRepo),
          interviewsRepositoryProvider.overrideWithValue(mockInterviewsRepo),
          applicationsClockProvider.overrideWithValue(() => nowUtc),
          authNotifierProvider.overrideWith(() => authNotifier),
          deviceTimezoneNotifierProvider.overrideWith(() => tzNotifier),
          connectivityChangesProvider.overrideWithValue(
            connectivityController.stream,
          ),
          internetReachabilityCheckProvider.overrideWithValue(
            () async => isOnline,
          ),
        ],
      );
    }

    setUp(() {
      mockAppsRepo = _MockApplicationsRepository();
      mockInterviewsRepo = _MockInterviewsRepository();
      connectivityController =
          StreamController<List<ConnectivityResult>>.broadcast();
      isOnline = true;
      nowUtc = DateTime.utc(2026, 12, 24, 7, 0);
      authNotifier = _FakeAuthNotifier(const AuthAuthenticated(userA));
      tzNotifier = _FakeDeviceTimezoneNotifier('Asia/Manila');
    });

    tearDown(() async {
      await connectivityController.close();
    });

    test(
      'loads range, resolves cross-month interview parent via getApplication, and caches SWR navigation',
      () async {
        final decApp = _sampleApp(
          id: 'app-dec',
          company: 'Acme',
          appliedAt: DateTime.utc(2026, 12, 10, 12, 0),
        );
        final novApp = _sampleApp(
          id: 'app-nov',
          company: 'Initech',
          position: 'Principal Engineer',
          appliedAt: DateTime.utc(2026, 11, 20, 12, 0),
        );
        final decInterview = _sampleInterview(
          id: 'int-1',
          applicationId: 'app-nov',
          scheduledAt: DateTime.utc(2026, 12, 15, 16, 0), // Dec 16 00:00 Manila
        );

        when(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [decInterview]);

        when(
          () => mockAppsRepo.listApplicationsAppliedInRange(
            appliedFromWallClock: any(named: 'appliedFromWallClock'),
            appliedToWallClock: any(named: 'appliedToWallClock'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [decApp]);

        when(
          () => mockAppsRepo.getApplication(
            'app-nov',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => novApp);

        final container = createContainer();
        addTearDown(container.dispose);

        container.listen(calendarProvider, (_, _) {}, fireImmediately: true);
        await Future<void>.delayed(const Duration(milliseconds: 30));

        final state = container.read(calendarProvider);
        expect(state.hasLoadedCurrentRange, isTrue);
        expect(state.isLoadingInitial, isFalse);
        expect(state.focusedYear, 2026);
        expect(state.focusedMonth, 12);
        expect(state.today, const CalendarDay(2026, 12, 24));

        // Applied event lands on Dec 10 in Manila.
        final dec10 = state.eventsForDay(const CalendarDay(2026, 12, 10));
        expect(dec10, hasLength(1));
        expect(dec10.single.companyName, 'Acme');

        // Interview at 16:00 UTC lands on Dec 16 in Asia/Manila (+8), with
        // cross-month parent application resolved to Initech!
        final dec16 = state.eventsForDay(const CalendarDay(2026, 12, 16));
        expect(dec16, hasLength(1));
        expect(dec16.single.companyName, 'Initech');
        expect(dec16.single.positionTitle, 'Principal Engineer');

        // Navigate Next -> Previous: December is served immediately from cache
        // without re-calling repositories within 60s TTL.
        container.read(calendarProvider.notifier).goToNextMonth();
        await Future<void>.delayed(const Duration(milliseconds: 30));
        expect(container.read(calendarProvider).focusedYear, 2027);
        expect(container.read(calendarProvider).focusedMonth, 1);

        clearInteractions(mockInterviewsRepo);
        clearInteractions(mockAppsRepo);

        container.read(calendarProvider.notifier).goToPreviousMonth();
        final backState = container.read(calendarProvider);
        expect(backState.focusedYear, 2026);
        expect(backState.focusedMonth, 12);
        expect(backState.hasLoadedCurrentRange, isTrue);
        expect(backState.isRefreshing, isFalse);
        verifyNever(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        );
      },
    );

    test(
      'wipes cache synchronously on user switch/sign-out and invalidates on revisions',
      () async {
        when(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => const []);
        when(
          () => mockAppsRepo.listApplicationsAppliedInRange(
            appliedFromWallClock: any(named: 'appliedFromWallClock'),
            appliedToWallClock: any(named: 'appliedToWallClock'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => const []);

        final container = createContainer();
        addTearDown(container.dispose);

        container.listen(calendarProvider, (_, _) {}, fireImmediately: true);
        await Future<void>.delayed(const Duration(milliseconds: 30));
        expect(container.read(calendarCacheProvider).length, 1);

        // External interview mutation clears cache and refreshes.
        container.read(interviewsRevisionProvider.notifier).bump();
        await Future<void>.delayed(const Duration(milliseconds: 30));
        verify(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).called(2);

        // Switching user disposes and wipes previous user's cache.
        final previousCache = container.read(calendarCacheProvider);
        authNotifier.setAuthState(const AuthAuthenticated(userB));
        await Future<void>.delayed(const Duration(milliseconds: 30));
        expect(previousCache.length, 0);
      },
    );

    test(
      'fails fast while offline on uncached months and auto-recovers on reconnect',
      () async {
        isOnline = false;
        when(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => const []);
        when(
          () => mockAppsRepo.listApplicationsAppliedInRange(
            appliedFromWallClock: any(named: 'appliedFromWallClock'),
            appliedToWallClock: any(named: 'appliedToWallClock'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => const []);

        final container = createContainer();
        addTearDown(container.dispose);

        // Let ConnectivityNotifier finish its startup recheck -> offline.
        container.read(connectivityProvider);
        await Future<void>.delayed(const Duration(milliseconds: 20));
        expect(
          container.read(connectivityProvider),
          ConnectivityStatus.offline,
        );

        container.listen(calendarProvider, (_, _) {}, fireImmediately: true);
        final offlineState = container.read(calendarProvider);
        expect(offlineState.hasErrorWithoutData, isTrue);
        expect(offlineState.error, isA<NetworkUnavailableException>());
        verifyNever(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        );

        // Connectivity returns -> automatic recovery fetches the visible range.
        isOnline = true;
        connectivityController.add([ConnectivityResult.wifi]);
        await Future<void>.delayed(const Duration(milliseconds: 50));

        final recovered = container.read(calendarProvider);
        expect(recovered.hasLoadedCurrentRange, isTrue);
        expect(recovered.error, isNull);
        verify(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).called(1);
      },
    );

    test(
      're-buckets events automatically when deviceTimezoneProvider changes',
      () async {
        final interview = _sampleInterview(
          id: 'int-tz',
          applicationId: 'app-1',
          scheduledAt: DateTime.utc(2026, 12, 15, 16, 0),
          timezone: 'Asia/Tokyo',
        );
        final app = _sampleApp(
          id: 'app-1',
          company: 'Globex',
          appliedAt: DateTime.utc(2026, 12, 10, 12, 0),
        );

        when(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [interview]);
        when(
          () => mockAppsRepo.listApplicationsAppliedInRange(
            appliedFromWallClock: any(named: 'appliedFromWallClock'),
            appliedToWallClock: any(named: 'appliedToWallClock'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [app]);

        tzNotifier = _FakeDeviceTimezoneNotifier('UTC');
        final container = createContainer();
        addTearDown(container.dispose);

        container.listen(calendarProvider, (_, _) {}, fireImmediately: true);
        await Future<void>.delayed(const Duration(milliseconds: 30));

        // In UTC, 16:00Z is on Dec 15.
        expect(
          container
              .read(calendarProvider)
              .eventsForDay(const CalendarDay(2026, 12, 15)),
          hasLength(1),
        );

        // User travels to Asia/Tokyo (+9): 16:00Z is now Dec 16 01:00 JST.
        tzNotifier.setTimezone('Asia/Tokyo');
        await Future<void>.delayed(const Duration(milliseconds: 30));

        expect(
          container
              .read(calendarProvider)
              .eventsForDay(const CalendarDay(2026, 12, 15)),
          isEmpty,
        );
        expect(
          container
              .read(calendarProvider)
              .eventsForDay(const CalendarDay(2026, 12, 16)),
          hasLength(1),
        );
      },
    );
  });
}

import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/features/applications/application/application_detail_notifier.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/data/models/status_changelog.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';
import 'package:mocktail/mocktail.dart';

class _MockApplicationsRepository extends Mock
    implements ApplicationsRepository {}

class _MockInterviewsRepository extends Mock implements InterviewsRepository {}

class _TestAuthNotifier extends AuthNotifier {
  _TestAuthNotifier(this._initialState);

  final AuthState _initialState;

  @override
  AuthState build() => _initialState;

  void setAuthState(AuthState next) {
    state = next;
  }
}

JobApplication _sampleApp({
  String id = 'app-1',
  String company = 'Acme Corp',
  ApplicationStatus status = ApplicationStatus.applied,
  DateTime? appliedAt,
  DateTime? deletedAt,
}) {
  final ts = DateTime.utc(2026, 12, 1, 9, 0);
  return JobApplication(
    id: id,
    userId: 'user-1',
    companyName: company,
    positionTitle: 'Software Engineer',
    status: status,
    appliedAt: appliedAt,
    createdAt: ts,
    updatedAt: ts,
    deletedAt: deletedAt,
  );
}

JobApplicationInterview _sampleInterview({
  String id = 'int-1',
  InterviewType type = InterviewType.technical,
}) {
  final ts = DateTime.utc(2026, 12, 25, 14, 0);
  return JobApplicationInterview(
    id: id,
    applicationId: 'app-1',
    type: type,
    scheduledAt: ts,
    timezone: 'America/New_York',
    location: 'Google Meet',
    notes: 'Prep notes',
    createdAt: ts,
    updatedAt: ts,
  );
}

StatusChangelog _sampleChangelog({
  String id = 'cl-1',
  ApplicationStatus oldStatus = ApplicationStatus.draft,
  ApplicationStatus newStatus = ApplicationStatus.applied,
}) {
  return StatusChangelog(
    id: id,
    jobApplicationId: 'app-1',
    oldStatus: oldStatus,
    newStatus: newStatus,
    createdAt: DateTime.utc(2026, 12, 2, 10, 0),
  );
}

Future<void> _flushMicrotasks() async {
  await Future<void>.delayed(const Duration(milliseconds: 20));
}

void main() {
  late _MockApplicationsRepository mockAppsRepo;
  late _MockInterviewsRepository mockInterviewsRepo;
  late StreamController<List<ConnectivityResult>> connectivityController;
  late bool isReachable;
  late DateTime fakeNow;
  late _TestAuthNotifier authNotifier;

  const user1 = AuthUser(
    id: 'user-1',
    email: 'ada@example.com',
    name: 'Ada',
    emailVerified: true,
    defaultCurrency: 'USD',
  );
  const user2 = AuthUser(
    id: 'user-2',
    email: 'grace@example.com',
    name: 'Grace',
    emailVerified: true,
    defaultCurrency: 'USD',
  );

  setUpAll(() {
    registerFallbackValue(const ApplicationFilters());
    registerFallbackValue(CancelToken());
    registerFallbackValue(const UpdateApplicationRequest());
    registerFallbackValue(
      const UpdateApplicationStatusRequest(status: ApplicationStatus.interview),
    );
    registerFallbackValue(
      const CreateInterviewRequest(
        type: InterviewType.screening,
        scheduledAt: '2026-12-25T14:00:00.000Z',
        timezone: 'UTC',
      ),
    );
    registerFallbackValue(const UpdateInterviewRequest());
  });

  setUp(() {
    mockAppsRepo = _MockApplicationsRepository();
    mockInterviewsRepo = _MockInterviewsRepository();
    connectivityController =
        StreamController<List<ConnectivityResult>>.broadcast();
    isReachable = true;
    fakeNow = DateTime.utc(2026, 12, 22, 12, 0);
    authNotifier = _TestAuthNotifier(const AuthAuthenticated(user1));

    when(
      () => mockAppsRepo.listApplications(
        filters: any(named: 'filters'),
        page: any(named: 'page'),
        limit: any(named: 'limit'),
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => const PaginatedApplications(data: [], count: 0));
  });

  tearDown(() async {
    await connectivityController.close();
  });

  ProviderContainer createContainer() {
    final container = ProviderContainer(
      overrides: [
        authNotifierProvider.overrideWith(() => authNotifier),
        applicationsRepositoryProvider.overrideWithValue(mockAppsRepo),
        interviewsRepositoryProvider.overrideWithValue(mockInterviewsRepo),
        applicationsClockProvider.overrideWithValue(() => fakeNow),
        connectivityChangesProvider.overrideWithValue(
          connectivityController.stream,
        ),
        internetReachabilityCheckProvider.overrideWithValue(
          () async => isReachable,
        ),
      ],
    );
    addTearDown(container.dispose);
    return container;
  }

  group('ApplicationDetailNotifier', () {
    test(
      'loads application, interviews, and status changelogs in parallel',
      () async {
        final fetchedApp = _sampleApp(
          appliedAt: DateTime.utc(2026, 12, 2, 10, 0),
        );
        when(
          () => mockAppsRepo.getApplication(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => fetchedApp);
        when(
          () => mockInterviewsRepo.listApplicationInterviews(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [_sampleInterview()]);
        when(
          () => mockAppsRepo.listStatusChangelogs(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [_sampleChangelog()]);

        final container = createContainer();
        final sub = container.listen(
          applicationDetailProvider('app-1'),
          (_, _) {},
        );
        addTearDown(sub.close);

        await _flushMicrotasks();

        final state = container.read(applicationDetailProvider('app-1'));
        expect(state.application, fetchedApp);
        expect(state.interviews, hasLength(1));
        expect(state.statusChangelogs, hasLength(1));
        expect(state.isLoadingApplication, isFalse);
        expect(state.isRefreshing, isFalse);
        expect(state.applicationError, isNull);
      },
    );

    test(
      'preserves seeded list application when offline refresh fails',
      () async {
        when(
          () => mockAppsRepo.getApplication(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenThrow(const NetworkUnavailableException());
        when(
          () => mockInterviewsRepo.listApplicationInterviews(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenThrow(const NetworkUnavailableException());
        when(
          () => mockAppsRepo.listStatusChangelogs(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenThrow(const NetworkUnavailableException());

        final container = createContainer();
        final seeded = _sampleApp(company: 'Seeded Corp');
        container
            .read(applicationsCacheProvider)
            .write(
              userId: user1.id,
              filters: const ApplicationFilters(),
              items: [seeded],
              totalCount: 1,
              loadedPage: 1,
              lastPageFetchedCount: 1,
            );

        final sub = container.listen(
          applicationDetailProvider('app-1'),
          (_, _) {},
        );
        addTearDown(sub.close);

        await _flushMicrotasks();

        final state = container.read(applicationDetailProvider('app-1'));
        expect(state.application?.companyName, 'Seeded Corp');
        expect(state.applicationError, isNull);
        expect(state.interviewsError, isA<NetworkUnavailableException>());
        expect(state.changelogsError, isA<NetworkUnavailableException>());
      },
    );

    test('automatically recovers after Offline -> Online transition', () async {
      var shouldFail = true;
      when(
        () => mockAppsRepo.getApplication(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async {
        if (shouldFail) throw const NetworkUnavailableException();
        return _sampleApp(company: 'Recovered Corp');
      });
      when(
        () => mockInterviewsRepo.listApplicationInterviews(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async {
        if (shouldFail) throw const NetworkUnavailableException();
        return [_sampleInterview()];
      });
      when(
        () => mockAppsRepo.listStatusChangelogs(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async {
        if (shouldFail) throw const NetworkUnavailableException();
        return [_sampleChangelog()];
      });

      final container = createContainer();
      final sub = container.listen(
        applicationDetailProvider('app-1'),
        (_, _) {},
      );
      addTearDown(sub.close);

      await _flushMicrotasks();
      expect(
        container.read(applicationDetailProvider('app-1')).applicationError,
        isA<NetworkUnavailableException>(),
      );

      // Go offline, then restore network reachability.
      isReachable = false;
      connectivityController.add([ConnectivityResult.none]);
      await _flushMicrotasks();

      shouldFail = false;
      isReachable = true;
      connectivityController.add([ConnectivityResult.wifi]);
      await _flushMicrotasks();

      final state = container.read(applicationDetailProvider('app-1'));
      expect(state.application?.companyName, 'Recovered Corp');
      expect(state.applicationError, isNull);
      expect(state.interviews, hasLength(1));
      expect(state.statusChangelogs, hasLength(1));
    });

    test(
      'preserves soft-deleted seed without 404 fetch and loads after restore',
      () async {
        final deletedSeed = _sampleApp(deletedAt: DateTime.utc(2026, 12, 20));
        final restoredApp = _sampleApp();

        when(() => mockAppsRepo.restoreApplication('app-1'))
            .thenAnswer((_) async => restoredApp);
        when(
          () => mockAppsRepo.getApplication(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => restoredApp);
        when(
          () => mockInterviewsRepo.listApplicationInterviews(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [_sampleInterview()]);
        when(
          () => mockAppsRepo.listStatusChangelogs(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [_sampleChangelog()]);

        final container = createContainer();
        container
            .read(applicationsCacheProvider)
            .write(
              userId: user1.id,
              filters: const ApplicationFilters(showDeleted: true),
              items: [deletedSeed],
              totalCount: 1,
              loadedPage: 1,
              lastPageFetchedCount: 1,
            );

        final sub = container.listen(
          applicationDetailProvider('app-1'),
          (_, _) {},
        );
        addTearDown(sub.close);

        await _flushMicrotasks();

        // Soft-deleted seed must NOT fire GET /applications/app-1 (which returns 404).
        verifyNever(
          () => mockAppsRepo.getApplication(
            'app-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        );
        expect(
          container.read(applicationDetailProvider('app-1')).isDeleted,
          isTrue,
        );

        await container
            .read(applicationDetailProvider('app-1').notifier)
            .restore();
        await _flushMicrotasks();

        final restoredState = container.read(
          applicationDetailProvider('app-1'),
        );
        expect(restoredState.isDeleted, isFalse);
        expect(restoredState.interviews, hasLength(1));
        expect(restoredState.statusChangelogs, hasLength(1));
      },
    );

    test('wipes detail cache synchronously on user switch', () async {
      when(
        () => mockAppsRepo.getApplication(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => _sampleApp());
      when(
        () => mockInterviewsRepo.listApplicationInterviews(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => const []);
      when(
        () => mockAppsRepo.listStatusChangelogs(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => const []);

      final container = createContainer();
      final sub = container.listen(
        applicationDetailProvider('app-1'),
        (_, _) {},
      );
      addTearDown(sub.close);

      await _flushMicrotasks();
      expect(container.read(applicationsCacheProvider).detailLength, 1);

      authNotifier.setAuthState(const AuthAuthenticated(user2));
      expect(container.read(applicationsCacheProvider).detailLength, 0);
    });

    test('handles interview create, update, and delete mutations', () async {
      when(
        () => mockAppsRepo.getApplication(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => _sampleApp());
      when(
        () => mockInterviewsRepo.listApplicationInterviews(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => const []);
      when(
        () => mockAppsRepo.listStatusChangelogs(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => const []);
      when(() => mockInterviewsRepo.createInterview('app-1', any()))
          .thenAnswer((_) async => _sampleInterview(id: 'int-1'));
      when(() => mockInterviewsRepo.updateInterview('app-1', 'int-1', any()))
          .thenAnswer(
            (_) async =>
                _sampleInterview(id: 'int-1', type: InterviewType.finalRound),
          );
      when(() => mockInterviewsRepo.deleteInterview('app-1', 'int-1'))
          .thenAnswer((_) async {});

      final container = createContainer();
      final sub = container.listen(
        applicationDetailProvider('app-1'),
        (_, _) {},
      );
      addTearDown(sub.close);

      await _flushMicrotasks();

      final notifier = container.read(
        applicationDetailProvider('app-1').notifier,
      );
      await notifier.createInterview(
        const CreateInterviewRequest(
          type: InterviewType.technical,
          scheduledAt: '2026-12-25T14:00:00.000Z',
          timezone: 'America/New_York',
        ),
      );
      expect(
        container.read(applicationDetailProvider('app-1')).interviews,
        hasLength(1),
      );

      await notifier.updateInterview(
        'int-1',
        const UpdateInterviewRequest(type: InterviewType.finalRound),
      );
      expect(
        container
            .read(applicationDetailProvider('app-1'))
            .interviews
            .first
            .type,
        InterviewType.finalRound,
      );

      await notifier.deleteInterview('int-1');
      expect(
        container.read(applicationDetailProvider('app-1')).interviews,
        isEmpty,
      );
    });
  });
}

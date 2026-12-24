import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/features/applications/application/application_filters_notifier.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/application/applications_list_notifier.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mocktail/mocktail.dart';

class _MockApplicationsRepository extends Mock
    implements ApplicationsRepository {}

class _MockAuthRepository extends Mock implements AuthRepository {}

JobApplication _makeApp(int i, {String userId = 'user-1'}) {
  final ts = DateTime.utc(2026, 12, 1, 10, i % 60);
  return JobApplication(
    id: 'app-$i',
    userId: userId,
    companyName: 'Company $i',
    positionTitle: 'Engineer $i',
    status: ApplicationStatus.applied,
    createdAt: ts,
    updatedAt: ts,
  );
}

void main() {
  late _MockApplicationsRepository mockRepo;
  late _MockAuthRepository mockAuthRepo;
  late DateTime fakeNow;

  const user1 = AuthUser(
    id: 'user-1',
    email: 'ada@example.com',
    name: 'Ada Lovelace',
  );
  const user2 = AuthUser(
    id: 'user-2',
    email: 'grace@example.com',
    name: 'Grace Hopper',
  );

  setUpAll(() {
    registerFallbackValue(const ApplicationFilters());
    registerFallbackValue(CancelToken());
    registerFallbackValue(
      const CreateApplicationRequest(companyName: 'A', positionTitle: 'B'),
    );
  });

  setUp(() {
    mockRepo = _MockApplicationsRepository();
    mockAuthRepo = _MockAuthRepository();
    fakeNow = DateTime.utc(2026, 12, 22, 10, 0);

    when(() => mockAuthRepo.getCurrentSession()).thenAnswer((_) async => user1);
    when(() => mockAuthRepo.signOut()).thenAnswer((_) async {});
  });

  ProviderContainer makeContainer({AuthUser initialUser = user1}) {
    final container = ProviderContainer(
      overrides: [
        applicationsRepositoryProvider.overrideWithValue(mockRepo),
        authRepositoryProvider.overrideWithValue(mockAuthRepo),
        applicationsClockProvider.overrideWithValue(() => fakeNow),
        connectivityChangesProvider.overrideWithValue(
          const Stream<List<ConnectivityResult>>.empty(),
        ),
        internetReachabilityCheckProvider.overrideWithValue(() async => true),
      ],
    );
    container.read(authNotifierProvider.notifier).setAuthenticated(initialUser);
    return container;
  }

  group('ApplicationsCache', () {
    test('evicts least-recently-used entry when maxEntries exceeded', () {
      final cache = ApplicationsCache(maxEntries: 2, clock: () => fakeNow);
      const f1 = ApplicationFilters(search: 'one');
      const f2 = ApplicationFilters(search: 'two');
      const f3 = ApplicationFilters(search: 'three');

      cache.write(
        userId: 'u1',
        filters: f1,
        items: [_makeApp(1)],
        totalCount: 1,
        loadedPage: 1,
        lastPageFetchedCount: 1,
      );
      cache.write(
        userId: 'u1',
        filters: f2,
        items: [_makeApp(2)],
        totalCount: 1,
        loadedPage: 1,
        lastPageFetchedCount: 1,
      );
      // Promote f1 so f2 becomes least-recently-used.
      expect(cache.read('u1', f1), isNotNull);

      cache.write(
        userId: 'u1',
        filters: f3,
        items: [_makeApp(3)],
        totalCount: 1,
        loadedPage: 1,
        lastPageFetchedCount: 1,
      );

      expect(cache.length, 2);
      expect(cache.read('u1', f2), isNull);
      expect(cache.read('u1', f1), isNotNull);
      expect(cache.read('u1', f3), isNotNull);
    });
  });

  group('ApplicationsListNotifier', () {
    test(
      'loads page 1, appends deduplicated page 2, and stops when short',
      () async {
        final page1 = [for (var i = 1; i <= 20; i++) _makeApp(i)];
        // Simulate offset shift: app-20 reappears on page 2.
        final page2 = [_makeApp(20), _makeApp(21), _makeApp(22)];

        when(
          () => mockRepo.listApplications(
            filters: any(named: 'filters'),
            page: 1,
            limit: kDefaultPageSize,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer(
          (_) async => PaginatedApplications(data: page1, count: 25),
        );
        when(
          () => mockRepo.listApplications(
            filters: any(named: 'filters'),
            page: 2,
            limit: kDefaultPageSize,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer(
          (_) async => PaginatedApplications(data: page2, count: 25),
        );

        final container = makeContainer();
        addTearDown(container.dispose);

        container.read(applicationsListProvider);
        await pumpEventQueue();

        var state = container.read(applicationsListProvider);
        expect(state.items.length, 20);
        expect(state.totalCount, 25);
        expect(state.hasMore, isTrue);

        await container.read(applicationsListProvider.notifier).loadNextPage();

        state = container.read(applicationsListProvider);
        expect(state.items.length, 22);
        expect(state.items.map((e) => e.id).toSet().length, 22);
        // Short page (< 20 items) prevents infinite retry loop even though 22 < 25.
        expect(state.hasMore, isFalse);
      },
    );

    test('preserves page 1 items when page 2 fails mid-scroll', () async {
      final page1 = [for (var i = 1; i <= 20; i++) _makeApp(i)];
      when(
        () => mockRepo.listApplications(
          filters: any(named: 'filters'),
          page: 1,
          limit: kDefaultPageSize,
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => PaginatedApplications(data: page1, count: 40));
      when(
        () => mockRepo.listApplications(
          filters: any(named: 'filters'),
          page: 2,
          limit: kDefaultPageSize,
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenThrow(const NetworkUnavailableException());

      final container = makeContainer();
      addTearDown(container.dispose);

      container.read(applicationsListProvider);
      await pumpEventQueue();

      await container.read(applicationsListProvider.notifier).loadNextPage();

      final state = container.read(applicationsListProvider);
      expect(state.items.length, 20);
      expect(state.loadMoreError, isA<NetworkUnavailableException>());
      expect(state.initialError, isNull);
    });

    test('serves fresh cache hit without refetch and revalidates when stale', () async {
      when(
        () => mockRepo.listApplications(
          filters: any(named: 'filters'),
          page: 1,
          limit: kDefaultPageSize,
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer(
        (_) async => PaginatedApplications(data: [_makeApp(1)], count: 1),
      );

      final container = makeContainer();
      addTearDown(container.dispose);

      // Keep provider alive across filter switches.
      final sub = container.listen(applicationsListProvider, (_, _) {});
      addTearDown(sub.close);
      await pumpEventQueue();

      // Switch to search filter and back within 60s -> cache hit (no refetch).
      container.read(applicationFiltersProvider.notifier).setSearch('foo');
      await pumpEventQueue();
      fakeNow = fakeNow.add(const Duration(seconds: 30));
      container.read(applicationFiltersProvider.notifier).clearAll();
      await pumpEventQueue();

      verify(
        () => mockRepo.listApplications(
          filters: const ApplicationFilters(),
          page: 1,
          limit: kDefaultPageSize,
          cancelToken: any(named: 'cancelToken'),
        ),
      ).called(1);

      // Advance past 60s TTL -> triggers background stale-while-revalidate.
      container.read(applicationFiltersProvider.notifier).setSearch('foo');
      await pumpEventQueue();
      fakeNow = fakeNow.add(const Duration(seconds: 61));
      container.read(applicationFiltersProvider.notifier).clearAll();
      await pumpEventQueue();

      verify(
        () => mockRepo.listApplications(
          filters: const ApplicationFilters(),
          page: 1,
          limit: kDefaultPageSize,
          cancelToken: any(named: 'cancelToken'),
        ),
      ).called(1);
    });

    test(
      'purges cache and filters when user signs out or switches accounts',
      () async {
        when(
          () => mockRepo.listApplications(
            filters: any(named: 'filters'),
            page: 1,
            limit: kDefaultPageSize,
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer(
          (_) async => PaginatedApplications(data: [_makeApp(1)], count: 1),
        );

        final container = makeContainer();
        addTearDown(container.dispose);

        final sub = container.listen(applicationsListProvider, (_, _) {});
        addTearDown(sub.close);

        container.read(applicationFiltersProvider.notifier).setSearch('secret');
        await pumpEventQueue();
        expect(container.read(applicationsCacheProvider).length, 1);

        // Sign out -> filters reset and cache disposed/cleared.
        await container.read(authNotifierProvider.notifier).signOut();
        await pumpEventQueue();

        expect(
          container.read(applicationFiltersProvider),
          const ApplicationFilters(),
        );
        expect(container.read(applicationsCacheProvider).length, 0);
        expect(container.read(applicationsListProvider).items, isEmpty);

        // Switch to user2 -> fresh isolated state.
        container.read(authNotifierProvider.notifier).setAuthenticated(user2);
        await pumpEventQueue();
        expect(
          container
              .read(applicationsCacheProvider)
              .read('user-1', const ApplicationFilters()),
          isNull,
        );
      },
    );
  });
}

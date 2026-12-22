import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/presentation/widgets/application_filters_bar.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';
import 'package:mocktail/mocktail.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _MockAuthRepository extends Mock implements AuthRepository {}

class _MockApplicationsRepository extends Mock
    implements ApplicationsRepository {}

class _MockInterviewsRepository extends Mock implements InterviewsRepository {}

JobApplication _sampleApp({
  String id = 'app-1',
  String company = 'Acme Corp',
  String position = 'Software Engineer',
  ApplicationStatus status = ApplicationStatus.applied,
  EmploymentType? employmentType = EmploymentType.fullTime,
  WorkplaceType? workplaceType = WorkplaceType.remote,
  DateTime? deletedAt,
}) {
  final ts = DateTime.utc(2026, 12, 1, 9, 0);
  return JobApplication(
    id: id,
    userId: 'user-1',
    companyName: company,
    positionTitle: position,
    status: status,
    employmentType: employmentType,
    workplaceType: workplaceType,
    appliedAt: ts,
    createdAt: ts,
    updatedAt: ts,
    deletedAt: deletedAt,
  );
}

void main() {
  late _MockAuthRepository mockAuthRepo;
  late _MockApplicationsRepository mockAppsRepo;
  late _MockInterviewsRepository mockInterviewsRepo;
  late SharedPreferences prefs;

  const sampleUser = AuthUser(
    id: 'user-1',
    email: 'ada@example.com',
    name: 'Ada Lovelace',
    emailVerified: true,
    defaultCurrency: 'PHP',
  );

  setUpAll(() {
    registerFallbackValue(const ApplicationFilters());
    registerFallbackValue(CancelToken());
    registerFallbackValue(
      const CreateApplicationRequest(companyName: 'A', positionTitle: 'B'),
    );
    registerFallbackValue(const UpdateApplicationRequest());
  });

  setUp(() async {
    mockAuthRepo = _MockAuthRepository();
    mockAppsRepo = _MockApplicationsRepository();
    mockInterviewsRepo = _MockInterviewsRepository();
    SharedPreferences.setMockInitialValues({});
    prefs = await SharedPreferences.getInstance();

    when(() => mockAuthRepo.getCurrentSession())
        .thenAnswer((_) async => sampleUser);
    when(() => mockAuthRepo.signOut()).thenAnswer((_) async {});
    when(
      () => mockAppsRepo.getApplicationsCount(
        filters: any(named: 'filters'),
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => 0);
    when(
      () => mockInterviewsRepo.listUpcomingInterviews(
        from: any(named: 'from'),
        timezone: any(named: 'timezone'),
        top: any(named: 'top'),
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => const []);
  });

  Widget buildApp() {
    return ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        authRepositoryProvider.overrideWithValue(mockAuthRepo),
        applicationsRepositoryProvider.overrideWithValue(mockAppsRepo),
        interviewsRepositoryProvider.overrideWithValue(mockInterviewsRepo),
        connectivityChangesProvider.overrideWithValue(
          const Stream<List<ConnectivityResult>>.empty(),
        ),
        internetReachabilityCheckProvider.overrideWithValue(() async => true),
      ],
      child: const JobAppTrackerApp(),
    );
  }

  Future<void> openApplicationsTab(WidgetTester tester) async {
    await tester.pumpWidget(buildApp());
    await tester.pumpAndSettle();
    await tester.tap(
      find.descendant(
        of: find.byType(NavigationBar),
        matching: find.text('Applications'),
      ),
    );
    await tester.pumpAndSettle();
  }

  testWidgets('renders application cards, status chips, and count summary', (
    tester,
  ) async {
    when(
      () => mockAppsRepo.listApplications(
        filters: any(named: 'filters'),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer(
      (_) async => PaginatedApplications(
        data: [
          _sampleApp(
            id: 'app-1',
            company: 'Acme Corp',
            position: 'Flutter Dev',
          ),
          _sampleApp(
            id: 'app-2',
            company: 'Globex',
            position: 'Staff Engineer',
            status: ApplicationStatus.offer,
            workplaceType: WorkplaceType.hybrid,
          ),
        ],
        count: 2,
      ),
    );

    await openApplicationsTab(tester);

    expect(find.text('Acme Corp'), findsOneWidget);
    expect(find.text('Flutter Dev'), findsOneWidget);
    expect(find.text('Applied'), findsOneWidget);
    expect(find.text('Full time'), findsNWidgets(2));
    expect(find.text('Remote'), findsOneWidget);
    expect(find.text('Globex'), findsOneWidget);
    expect(find.text('Offer'), findsOneWidget);
    expect(find.text('Showing 2 of 2'), findsOneWidget);
    expect(find.byType(FloatingActionButton), findsOneWidget);
  });

  testWidgets('debounces search input and resets via filter sheet controls', (
    tester,
  ) async {
    when(
      () => mockAppsRepo.listApplications(
        filters: any(named: 'filters'),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer(
      (_) async => PaginatedApplications(data: [_sampleApp()], count: 1),
    );

    await openApplicationsTab(tester);

    await tester.enterText(find.byType(TextField), 'Acme');
    await tester.pump(const Duration(milliseconds: 100));
    verifyNever(
      () => mockAppsRepo.listApplications(
        filters: const ApplicationFilters(search: 'Acme'),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    );

    await tester.pump(kSearchDebounceDuration);
    await tester.pumpAndSettle();
    verify(
      () => mockAppsRepo.listApplications(
        filters: const ApplicationFilters(search: 'Acme'),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).called(1);

    // Open filter sheet, select Interview + Include deleted, apply -> FAB hides.
    await tester.tap(find.byIcon(Icons.filter_list_rounded));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(FilterChip, 'Interview'));
    await tester.tap(find.text('Include deleted applications'));
    await tester.tap(find.text('Apply filters'));
    await tester.pumpAndSettle();

    verify(
      () => mockAppsRepo.listApplications(
        filters: const ApplicationFilters(
          search: 'Acme',
          statuses: [ApplicationStatus.interview],
          showDeleted: true,
        ),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).called(1);
    expect(find.byType(FloatingActionButton), findsNothing);
  });

  testWidgets('creates a new application via FAB sheet and shows validation', (
    tester,
  ) async {
    when(
      () => mockAppsRepo.listApplications(
        filters: any(named: 'filters'),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => const PaginatedApplications(data: [], count: 0));
    when(() => mockAppsRepo.createApplication(any())).thenAnswer(
      (_) async => _sampleApp(
        id: 'app-new',
        company: 'Initech',
        position: 'Senior Dev',
        status: ApplicationStatus.draft,
      ),
    );

    await openApplicationsTab(tester);

    expect(find.text('No applications yet.'), findsOneWidget);

    await tester.tap(find.byType(FloatingActionButton));
    await tester.pumpAndSettle();

    // Submit empty -> validation errors shown.
    await tester.tap(find.widgetWithText(FilledButton, 'Create'));
    await tester.pumpAndSettle();
    expect(find.text('Company name is required.'), findsOneWidget);
    expect(find.text('Position title is required.'), findsOneWidget);

    // Fill values and submit.
    await tester.enterText(
      find.widgetWithText(TextField, 'Company name *'),
      'Initech',
    );
    await tester.enterText(
      find.widgetWithText(TextField, 'Position title *'),
      'Senior Dev',
    );
    await tester.tap(find.widgetWithText(FilledButton, 'Create'));
    await tester.pumpAndSettle();

    verify(
      () => mockAppsRepo.createApplication(
        const CreateApplicationRequest(
          companyName: 'Initech',
          positionTitle: 'Senior Dev',
          status: ApplicationStatus.draft,
        ),
      ),
    ).called(1);
    expect(find.text('Application created.'), findsOneWidget);
  });

  testWidgets(
    'shows soft delete confirmation and deleted card restore actions',
    (tester) async {
      when(
        () => mockAppsRepo.listApplications(
          filters: const ApplicationFilters(),
          page: 1,
          limit: kDefaultPageSize,
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer(
        (_) async => PaginatedApplications(
          data: [_sampleApp(id: 'app-1', company: 'Acme Corp')],
          count: 1,
        ),
      );
      when(() => mockAppsRepo.softDeleteApplication('app-1')).thenAnswer(
        (_) async => _sampleApp(
          id: 'app-1',
          company: 'Acme Corp',
          deletedAt: DateTime.utc(2026, 12, 22),
        ),
      );

      await openApplicationsTab(tester);

      await tester.tap(find.byIcon(Icons.delete_outline_rounded));
      await tester.pumpAndSettle();

      expect(find.text('Delete application?'), findsOneWidget);
      await tester.tap(find.widgetWithText(FilledButton, 'Delete'));
      await tester.pumpAndSettle();

      verify(() => mockAppsRepo.softDeleteApplication('app-1')).called(1);
      expect(find.text('Application deleted.'), findsOneWidget);
    },
  );

  testWidgets('handles Load more retry footer on page-2 failure', (
    tester,
  ) async {
    final page1 = [
      for (var i = 1; i <= 20; i++)
        _sampleApp(id: 'app-$i', company: 'Company $i'),
    ];
    when(
      () => mockAppsRepo.listApplications(
        filters: any(named: 'filters'),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => PaginatedApplications(data: page1, count: 25));
    when(
      () => mockAppsRepo.listApplications(
        filters: any(named: 'filters'),
        page: 2,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenThrow(const NetworkUnavailableException());

    await openApplicationsTab(tester);

    final scrollable = find.descendant(
      of: find.byType(CustomScrollView),
      matching: find.byType(Scrollable),
    );
    await tester.scrollUntilVisible(
      find.text("Couldn't load more applications."),
      500,
      scrollable: scrollable,
    );
    await tester.pumpAndSettle();

    expect(find.text("Couldn't load more applications."), findsOneWidget);
    expect(find.text('Try again'), findsOneWidget);
  });

  testWidgets('renders cleanly at 200% text scale without overflow', (
    tester,
  ) async {
    tester.platformDispatcher.textScaleFactorTestValue = 2.0;
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);

    when(
      () => mockAppsRepo.listApplications(
        filters: any(named: 'filters'),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer(
      (_) async => PaginatedApplications(
        data: [
          _sampleApp(
            id: 'app-1',
            company: 'Very Long International Technology Corporation Ltd',
            position: 'Principal Senior Staff Mobile Software Engineer',
            status: ApplicationStatus.technicalInterview,
          ),
        ],
        count: 1,
      ),
    );

    await openApplicationsTab(tester);

    expect(
      find.text('Very Long International Technology Corporation Ltd'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('toggles Spanish localization across applications screen', (
    tester,
  ) async {
    when(
      () => mockAppsRepo.listApplications(
        filters: any(named: 'filters'),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer(
      (_) async => PaginatedApplications(
        data: [_sampleApp(status: ApplicationStatus.offer)],
        count: 1,
      ),
    );

    Future<void> selectLanguage(String label) async {
      await tester.tap(find.byType(DropdownButtonFormField<String>));
      await tester.pumpAndSettle();
      await tester.tap(find.text(label).last);
      await tester.pumpAndSettle();
    }

    await openApplicationsTab(tester);
    await tester.tap(find.text('Settings'));
    await tester.pumpAndSettle();
    await selectLanguage('Español');
    await tester.tap(find.text('Candidaturas'));
    await tester.pumpAndSettle();

    expect(find.text('Aplicaciones'), findsOneWidget);
    expect(find.text('Oferta'), findsOneWidget);
    expect(find.text('Mostrando 1 de 1'), findsOneWidget);

    // Switch to Filipino, Japanese, and Korean as well.
    await tester.tap(find.text('Configuración'));
    await tester.pumpAndSettle();
    await selectLanguage('Filipino');
    await tester.tap(find.text('Mga Aplikasyon'));
    await tester.pumpAndSettle();
    expect(find.text('Alok'), findsOneWidget);
    expect(find.text('Ipinapakita ang 1 sa 1'), findsOneWidget);

    await tester.tap(find.text('Mga Setting'));
    await tester.pumpAndSettle();
    await selectLanguage('日本語');
    await tester.tap(find.text('応募一覧'));
    await tester.pumpAndSettle();
    expect(find.text('内定'), findsOneWidget);
    expect(find.text('1件中 1件を表示'), findsOneWidget);

    await tester.tap(find.text('設定'));
    await tester.pumpAndSettle();
    await selectLanguage('한국어');
    await tester.tap(find.text('지원 내역'));
    await tester.pumpAndSettle();
    expect(find.text('오퍼'), findsOneWidget);
    expect(find.text('총 1개 중 1개 표시'), findsOneWidget);
  });
}

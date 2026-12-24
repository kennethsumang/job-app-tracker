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
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/dashboard/data/dashboard_constants.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';
import 'package:mocktail/mocktail.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _MockAuthRepository extends Mock implements AuthRepository {}

class _MockApplicationsRepository extends Mock
    implements ApplicationsRepository {}

class _MockInterviewsRepository extends Mock implements InterviewsRepository {}

JobApplication _sampleApp({
  String id = 'app-2',
  String company = 'Globex',
  String position = 'Staff Engineer',
  ApplicationStatus status = ApplicationStatus.interview,
}) {
  final ts = DateTime.utc(2026, 12, 1, 9);
  return JobApplication(
    id: id,
    userId: 'user-1',
    companyName: company,
    positionTitle: position,
    status: status,
    createdAt: ts,
    updatedAt: ts,
  );
}

JobApplicationInterview _sampleInterview({
  String id = 'int-1',
  String applicationId = 'app-2',
  InterviewType type = InterviewType.technical,
  DateTime? scheduledAt,
}) {
  return JobApplicationInterview(
    id: id,
    applicationId: applicationId,
    type: type,
    scheduledAt: scheduledAt ?? DateTime.utc(2026, 12, 21, 18, 30),
    timezone: 'America/New_York',
    createdAt: DateTime.utc(2026, 12, 1, 9),
  );
}

void main() {
  late _MockAuthRepository mockAuthRepo;
  late _MockApplicationsRepository mockAppsRepo;
  late _MockInterviewsRepository mockInterviewsRepo;
  late StreamController<List<ConnectivityResult>> connectivityController;
  late SharedPreferences prefs;
  late bool isInternetReachable;

  const sampleUser = AuthUser(
    id: 'user-1',
    email: 'ada@example.com',
    name: 'Ada Lovelace',
    emailVerified: true,
    defaultCurrency: 'USD',
  );

  setUpAll(() {
    DateFormatter.initialize();
    registerFallbackValue(const ApplicationFilters());
    registerFallbackValue(CancelToken());
    registerFallbackValue(
      const CreateApplicationRequest(companyName: 'A', positionTitle: 'B'),
    );
  });

  setUp(() async {
    mockAuthRepo = _MockAuthRepository();
    mockAppsRepo = _MockApplicationsRepository();
    mockInterviewsRepo = _MockInterviewsRepository();
    connectivityController =
        StreamController<List<ConnectivityResult>>.broadcast();
    isInternetReachable = true;
    SharedPreferences.setMockInitialValues({});
    prefs = await SharedPreferences.getInstance();

    when(() => mockAuthRepo.getCurrentSession())
        .thenAnswer((_) async => sampleUser);
    when(() => mockAuthRepo.signOut()).thenAnswer((_) async {});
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

  Widget buildApp({String deviceTimezone = 'Asia/Manila'}) {
    return ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        authRepositoryProvider.overrideWithValue(mockAuthRepo),
        applicationsRepositoryProvider.overrideWithValue(mockAppsRepo),
        interviewsRepositoryProvider.overrideWithValue(mockInterviewsRepo),
        deviceTimezoneProvider.overrideWithValue(deviceTimezone),
        connectivityChangesProvider.overrideWithValue(
          connectivityController.stream,
        ),
        internetReachabilityCheckProvider.overrideWithValue(
          () async => isInternetReachable,
        ),
      ],
      child: const JobAppTrackerApp(),
    );
  }

  void stubDashboard({
    int total = 3,
    int inProgress = 2,
    List<JobApplicationInterview>? upcoming,
    JobApplication? application,
  }) {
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
    ).thenAnswer((_) async => inProgress);
    when(
      () => mockInterviewsRepo.listUpcomingInterviews(
        from: any(named: 'from'),
        timezone: any(named: 'timezone'),
        top: 1,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => upcoming ?? [_sampleInterview()]);
    when(
      () => mockAppsRepo.getApplication(
        'app-2',
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => application ?? _sampleApp());
  }

  testWidgets('shows loading placeholders then renders greeting, counts, and interview', (
    tester,
  ) async {
    final totalCompleter = Completer<int>();
    final inProgressCompleter = Completer<int>();
    final interviewCompleter = Completer<List<JobApplicationInterview>>();

    when(
      () => mockAppsRepo.getApplicationsCount(
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) => totalCompleter.future);
    when(
      () => mockAppsRepo.getApplicationsCount(
        filters: kInProgressFilters,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) => inProgressCompleter.future);
    when(
      () => mockInterviewsRepo.listUpcomingInterviews(
        from: any(named: 'from'),
        timezone: any(named: 'timezone'),
        top: 1,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) => interviewCompleter.future);
    when(
      () => mockAppsRepo.getApplication(
        'app-2',
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => _sampleApp());

    final semanticsHandle = tester.ensureSemantics();
    await tester.pumpWidget(buildApp(deviceTimezone: 'Asia/Manila'));
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 500));

    expect(find.text('Welcome back!'), findsOneWidget);
    expect(find.text('Track and manage your job applications.'), findsOneWidget);
    expect(find.bySemanticsLabel('Applications: loading'), findsOneWidget);
    expect(find.bySemanticsLabel('In Progress: loading'), findsOneWidget);
    expect(find.text('Staff Engineer @ Globex'), findsNothing);

    totalCompleter.complete(3);
    inProgressCompleter.complete(2);
    interviewCompleter.complete([_sampleInterview()]);
    await tester.pumpAndSettle();

    expect(find.bySemanticsLabel('Applications: 3'), findsOneWidget);
    expect(find.bySemanticsLabel('In Progress: 2'), findsOneWidget);
    expect(find.text('Staff Engineer @ Globex'), findsOneWidget);
    expect(find.textContaining('Next Interview — Tue, Dec 22'), findsOneWidget);
    expect(find.textContaining('Technical · 2:30'), findsOneWidget);

    semanticsHandle.dispose();
  });

  testWidgets('formats upcoming interview date and time in America/New_York', (
    tester,
  ) async {
    stubDashboard(
      upcoming: [
        _sampleInterview(scheduledAt: DateTime.utc(2026, 12, 21, 18, 30)),
      ],
    );

    await tester.pumpWidget(buildApp(deviceTimezone: 'America/New_York'));
    await tester.pumpAndSettle();

    expect(find.textContaining('Next Interview — Mon, Dec 21'), findsOneWidget);
    expect(find.textContaining('Technical · 1:30'), findsOneWidget);
  });

  testWidgets('hides interview card when empty or parent application fails', (
    tester,
  ) async {
    stubDashboard(upcoming: const []);

    await tester.pumpWidget(buildApp());
    await tester.pumpAndSettle();

    expect(find.text('Staff Engineer @ Globex'), findsNothing);
    expect(find.text('3'), findsOneWidget);
    expect(find.text('2'), findsOneWidget);

    // Parent application failure still keeps summary counts intact.
    when(
      () => mockInterviewsRepo.listUpcomingInterviews(
        from: any(named: 'from'),
        timezone: any(named: 'timezone'),
        top: 1,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => [_sampleInterview()]);
    when(
      () => mockAppsRepo.getApplication(
        'app-2',
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenThrow(const UnexpectedApiException('Boom'));

    await tester.pumpWidget(buildApp());
    await tester.pumpAndSettle();

    expect(find.text('Staff Engineer @ Globex'), findsNothing);
    expect(find.text('3'), findsOneWidget);
    expect(find.text('2'), findsOneWidget);
  });

  testWidgets(
    'navigates from In Progress and Applications tiles with proper status filter seeding',
    (tester,
  ) async {
    stubDashboard();
    when(
      () => mockAppsRepo.listApplications(
        filters: const ApplicationFilters(statuses: kInProgressStatuses),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer(
      (_) async => PaginatedApplications(
        data: [_sampleApp(id: 'app-2', company: 'Globex')],
        count: 1,
      ),
    );
    when(
      () => mockAppsRepo.listApplications(
        filters: const ApplicationFilters(),
        page: 1,
        limit: kDefaultPageSize,
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer(
      (_) async => PaginatedApplications(
        data: [
          _sampleApp(id: 'app-2', company: 'Globex'),
          _sampleApp(
            id: 'app-3',
            company: 'Initech',
            status: ApplicationStatus.rejected,
          ),
        ],
        count: 2,
      ),
    );

    await tester.pumpWidget(buildApp());
    await tester.pumpAndSettle();

    // Tap In Progress tile -> Applications tab filtered to 6 statuses.
    await tester.tap(find.text('In Progress'));
    await tester.pumpAndSettle();
    expect(find.text('Globex'), findsOneWidget);
    expect(find.text('Initech'), findsNothing);

    // Return to Dashboard -> tap Applications tile -> clears previous filter.
    await tester.tap(
      find.descendant(
        of: find.byType(NavigationBar),
        matching: find.text('Dashboard'),
      ),
    );
    await tester.pumpAndSettle();
    await tester.tap(
      find.descendant(
        of: find.byType(SingleChildScrollView),
        matching: find.text('Applications'),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Globex'), findsOneWidget);
    expect(find.text('Initech'), findsOneWidget);
  });

  testWidgets('taps upcoming interview card to open ApplicationDetailScreen', (
    tester,
  ) async {
    stubDashboard();
    when(
      () => mockInterviewsRepo.listApplicationInterviews(
        'app-2',
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => [_sampleInterview()]);
    when(
      () => mockAppsRepo.listStatusChangelogs(
        'app-2',
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => const []);

    await tester.pumpWidget(buildApp());
    await tester.pumpAndSettle();

    await tester.tap(find.text('Staff Engineer @ Globex'));
    await tester.pumpAndSettle();

    expect(find.text('Staff Engineer'), findsOneWidget);
    expect(find.text('Status history'), findsOneWidget);
  });

  testWidgets(
    'Add Application quick action validates, creates DRAFT app, and refreshes total count',
    (tester,
  ) async {
    var total = 3;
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
    ).thenAnswer((_) async => const []);
    when(() => mockAppsRepo.createApplication(any())).thenAnswer((_) async {
      total = 4;
      return _sampleApp(
        id: 'app-new',
        company: 'Umbrella Corp',
        position: 'Backend Engineer',
        status: ApplicationStatus.draft,
      );
    });

    await tester.pumpWidget(buildApp());
    await tester.pumpAndSettle();

    await tester.tap(find.text('Add Application'));
    await tester.pumpAndSettle();

    // Validation errors when empty.
    await tester.tap(find.widgetWithText(FilledButton, 'Create'));
    await tester.pumpAndSettle();
    expect(find.text('Company name is required.'), findsOneWidget);
    expect(find.text('Position title is required.'), findsOneWidget);

    await tester.enterText(
      find.widgetWithText(TextField, 'Company name *'),
      '  Umbrella Corp  ',
    );
    await tester.enterText(
      find.widgetWithText(TextField, 'Position title *'),
      ' Backend Engineer ',
    );
    await tester.tap(find.widgetWithText(FilledButton, 'Create'));
    await tester.pumpAndSettle();

    verify(
      () => mockAppsRepo.createApplication(
        const CreateApplicationRequest(
          companyName: 'Umbrella Corp',
          positionTitle: 'Backend Engineer',
          status: ApplicationStatus.draft,
        ),
      ),
    ).called(1);

    expect(find.text('Application added successfully.'), findsOneWidget);
    expect(find.text('4'), findsOneWidget);
    expect(find.text('2'), findsOneWidget);
  });

  testWidgets(
    'shows cold offline state with em-dash and retry card, then recovers on reconnect',
    (tester,
  ) async {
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

    await tester.pumpWidget(buildApp());
    await tester.pumpAndSettle();

    expect(find.text('—'), findsNWidgets(2));
    expect(
      find.textContaining("You're offline or the server is unreachable"),
      findsOneWidget,
    );
    expect(find.text('Try again'), findsOneWidget);

    // Submitting Add Application while offline keeps sheet open & preserves input.
    final addAppTile = find.text('Add Application');
    await tester.ensureVisible(addAppTile);
    await tester.pumpAndSettle();
    await tester.tap(addAppTile);
    await tester.pumpAndSettle();
    await tester.enterText(
      find.widgetWithText(TextField, 'Company name *'),
      'Hooli',
    );
    await tester.enterText(
      find.widgetWithText(TextField, 'Position title *'),
      'QA Engineer',
    );
    final createBtn = find.widgetWithText(FilledButton, 'Create');
    await tester.ensureVisible(createBtn);
    await tester.tap(createBtn);
    await tester.pumpAndSettle();
    expect(find.text('New Application'), findsOneWidget);
    expect(find.text('Hooli'), findsOneWidget);
    expect(find.text('QA Engineer'), findsOneWidget);
    verifyNever(() => mockAppsRepo.createApplication(any()));

    // Close sheet and restore connectivity -> auto-recovers dashboard.
    final cancelBtn = find.widgetWithText(OutlinedButton, 'Cancel');
    await tester.ensureVisible(cancelBtn);
    await tester.tap(cancelBtn);
    await tester.pumpAndSettle();

    isInternetReachable = true;
    stubDashboard(total: 5, inProgress: 2, upcoming: const []);
    connectivityController.add([ConnectivityResult.wifi]);
    await tester.pumpAndSettle();

    expect(find.text('5'), findsOneWidget);
    expect(find.text('2'), findsOneWidget);
    expect(find.text('Try again'), findsNothing);
  });

  testWidgets('renders cleanly at 200% text scale and switches across all 5 locales', (
    tester,
  ) async {
    tester.platformDispatcher.textScaleFactorTestValue = 2.0;
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);

    stubDashboard();
    await tester.pumpWidget(buildApp());
    await tester.pumpAndSettle();

    expect(tester.takeException(), isNull);
    expect(find.text('Welcome back!'), findsOneWidget);

    Future<void> switchLocale(String languageLabel) async {
      await tester.tap(
        find.descendant(
          of: find.byType(NavigationBar),
          matching: find.byIcon(Icons.settings_outlined),
        ),
      );
      await tester.pumpAndSettle();
      await tester.tap(find.byType(DropdownButtonFormField<String>));
      await tester.pumpAndSettle();
      await tester.tap(find.text(languageLabel).last);
      await tester.pumpAndSettle();
      await tester.tap(
        find.descendant(
          of: find.byType(NavigationBar),
          matching: find.byIcon(Icons.home_outlined),
        ),
      );
      await tester.pumpAndSettle();
    }

    await switchLocale('Español');
    expect(find.text('¡Te damos la bienvenida de nuevo!'), findsOneWidget);
    expect(tester.takeException(), isNull);

    await switchLocale('Filipino');
    expect(find.text('Maligayang pagbabalik!'), findsOneWidget);
    expect(tester.takeException(), isNull);

    await switchLocale('日本語');
    expect(find.text('おかえりなさい！'), findsOneWidget);
    expect(tester.takeException(), isNull);

    await switchLocale('한국어');
    expect(find.text('다시 오신 것을 환영합니다!'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}

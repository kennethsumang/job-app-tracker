import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/l10n/app_localizations.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/safe_url_launcher.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/data/models/status_changelog.dart';
import 'package:mobile/features/applications/presentation/screens/application_detail_screen.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';
import 'package:mocktail/mocktail.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _MockAuthRepository extends Mock implements AuthRepository {}

class _MockApplicationsRepository extends Mock
    implements ApplicationsRepository {}

class _MockInterviewsRepository extends Mock implements InterviewsRepository {}

class _StaticAuthNotifier extends AuthNotifier {
  _StaticAuthNotifier(this._user);

  final AuthUser _user;

  @override
  AuthState build() => AuthAuthenticated(_user);
}

JobApplication _sampleApp({
  String id = 'app-1',
  String company = 'Acme Corp',
  String position = 'Senior Flutter Engineer',
  ApplicationStatus status = ApplicationStatus.applied,
  EmploymentType? employmentType = EmploymentType.fullTime,
  WorkplaceType? workplaceType = WorkplaceType.remote,
  String? jobLocation = 'Manila, PH',
  String? companyWebsite = 'https://acme.example.com',
  int? salaryMin = 80000,
  int? salaryMax = 125500,
  String? salaryCurrency = 'USD',
  String? notes = 'Great engineering culture.\nSecond line of notes.',
  DateTime? appliedAt,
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
    jobLocation: jobLocation,
    companyWebsite: companyWebsite,
    salaryMin: salaryMin,
    salaryMax: salaryMax,
    salaryCurrency: salaryCurrency,
    notes: notes,
    appliedAt: appliedAt ?? DateTime.utc(2026, 12, 2, 10, 0),
    createdAt: ts,
    updatedAt: ts,
    deletedAt: deletedAt,
  );
}

JobApplicationInterview _sampleInterview({
  String id = 'int-1',
  InterviewType type = InterviewType.technical,
  DateTime? scheduledAt,
  String? timezone = 'America/New_York',
  String? location = 'Google Meet',
  String? notes = 'Prepare system design questions',
}) {
  final ts = scheduledAt ?? DateTime.utc(2026, 10, 30, 14, 0);
  return JobApplicationInterview(
    id: id,
    applicationId: 'app-1',
    type: type,
    scheduledAt: ts,
    timezone: timezone,
    location: location,
    notes: notes,
    createdAt: DateTime.utc(2026, 10, 20, 8, 0),
    updatedAt: DateTime.utc(2026, 10, 20, 8, 0),
  );
}

void main() {
  late _MockAuthRepository mockAuthRepo;
  late _MockApplicationsRepository mockAppsRepo;
  late _MockInterviewsRepository mockInterviewsRepo;
  late SharedPreferences prefs;
  late List<Uri> launchedUris;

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
    registerFallbackValue(const UpdateApplicationRequest());
    registerFallbackValue(
      const UpdateApplicationStatusRequest(status: ApplicationStatus.interview),
    );
    registerFallbackValue(
      const CreateInterviewRequest(
        type: InterviewType.screening,
        scheduledAt: '2026-10-30T14:00:00.000Z',
        timezone: 'UTC',
      ),
    );
    registerFallbackValue(const UpdateInterviewRequest());
  });

  setUp(() async {
    mockAuthRepo = _MockAuthRepository();
    mockAppsRepo = _MockApplicationsRepository();
    mockInterviewsRepo = _MockInterviewsRepository();
    launchedUris = <Uri>[];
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
    ).thenAnswer(
      (_) async => PaginatedApplications(data: [_sampleApp()], count: 1),
    );
    when(
      () => mockAppsRepo.getApplicationsCount(
        filters: any(named: 'filters'),
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => 1);
    when(
      () => mockInterviewsRepo.listUpcomingInterviews(
        from: any(named: 'from'),
        timezone: any(named: 'timezone'),
        top: any(named: 'top'),
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => const []);
  });

  Widget buildDetailHarness({
    String applicationId = 'app-1',
    JobApplication? initialApplication,
    String deviceTimezone = 'Asia/Manila',
    Locale locale = const Locale('en'),
  }) {
    return ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        authNotifierProvider.overrideWith(
          () => _StaticAuthNotifier(sampleUser),
        ),
        applicationsRepositoryProvider.overrideWithValue(mockAppsRepo),
        interviewsRepositoryProvider.overrideWithValue(mockInterviewsRepo),
        deviceTimezoneProvider.overrideWithValue(deviceTimezone),
        externalUrlLauncherProvider.overrideWithValue((uri) async {
          launchedUris.add(uri);
          return true;
        }),
        connectivityChangesProvider.overrideWithValue(
          const Stream<List<ConnectivityResult>>.empty(),
        ),
        internetReachabilityCheckProvider.overrideWithValue(() async => true),
      ],
      child: MaterialApp(
        locale: locale,
        supportedLocales: AppLocalizations.supportedLocales,
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        home: ApplicationDetailScreen(
          applicationId: applicationId,
          initialApplication: initialApplication,
        ),
      ),
    );
  }

  testWidgets(
    'navigates from ApplicationsScreen card to ApplicationDetailScreen',
    (tester) async {
      final app = _sampleApp();
      when(
        () => mockAppsRepo.getApplication(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => app);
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

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            sharedPreferencesProvider.overrideWithValue(prefs),
            authRepositoryProvider.overrideWithValue(mockAuthRepo),
            applicationsRepositoryProvider.overrideWithValue(mockAppsRepo),
            interviewsRepositoryProvider.overrideWithValue(mockInterviewsRepo),
            deviceTimezoneProvider.overrideWithValue('Asia/Manila'),
            connectivityChangesProvider.overrideWithValue(
              const Stream<List<ConnectivityResult>>.empty(),
            ),
            internetReachabilityCheckProvider.overrideWithValue(
              () async => true,
            ),
          ],
          child: const JobAppTrackerApp(),
        ),
      );
      await tester.pumpAndSettle();

      await tester.tap(
        find.descendant(
          of: find.byType(NavigationBar),
          matching: find.text('Applications'),
        ),
      );
      await tester.pumpAndSettle();
      await tester.tap(find.text('Acme Corp'));
      await tester.pumpAndSettle();

      expect(find.text('Senior Flutter Engineer'), findsOneWidget);
      expect(find.text('No interviews yet'), findsOneWidget);
      expect(find.text('Status history'), findsOneWidget);
    },
  );

  testWidgets(
    'renders header, info card, safe website link, salary range, notes, and dual-timezone interview',
    (tester) async {
      final app = _sampleApp();
      when(
        () => mockAppsRepo.getApplication(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => app);
      when(
        () => mockInterviewsRepo.listApplicationInterviews(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer(
        (_) async => [
          _sampleInterview(
            scheduledAt: DateTime.utc(2026, 10, 30, 14, 0),
            timezone: 'America/New_York',
          ),
        ],
      );
      when(
        () => mockAppsRepo.listStatusChangelogs(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer(
        (_) async => [
          StatusChangelog(
            id: 'cl-1',
            jobApplicationId: 'app-1',
            oldStatus: ApplicationStatus.draft,
            newStatus: ApplicationStatus.applied,
            createdAt: DateTime.utc(2026, 12, 2, 10, 0),
          ),
        ],
      );

      await tester.pumpWidget(
        buildDetailHarness(deviceTimezone: 'Asia/Manila'),
      );
      await tester.pumpAndSettle();

      expect(find.text('Acme Corp'), findsNWidgets(2));
      expect(find.text('Senior Flutter Engineer'), findsOneWidget);
      expect(find.text('Full time'), findsOneWidget);
      expect(find.text('Remote'), findsOneWidget);
      expect(find.text('Manila, PH'), findsOneWidget);
      expect(find.text('USD 80k – 125.5k'), findsOneWidget);
      expect(
        find.text('Great engineering culture.\nSecond line of notes.'),
        findsOneWidget,
      );

      // Tapping valid https website launches external browser.
      await tester.tap(find.text('https://acme.example.com'));
      await tester.pumpAndSettle();
      expect(launchedUris, [Uri.parse('https://acme.example.com')]);

      // Dual timezone display: America/New_York AND Asia/Manila both shown.
      expect(find.textContaining('(America/New_York)'), findsOneWidget);
      expect(find.textContaining('(Asia/Manila)'), findsOneWidget);

      // Expand Status history timeline.
      await tester.scrollUntilVisible(
        find.text('Status history'),
        200,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.tap(find.text('Status history'));
      await tester.pumpAndSettle();
      expect(find.text('Draft'), findsOneWidget);
    },
  );

  testWidgets('does not launch non-http website schemes', (tester) async {
    final app = _sampleApp(companyWebsite: 'javascript:alert(1)');
    when(
      () => mockAppsRepo.getApplication(
        'app-1',
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => app);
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

    await tester.pumpWidget(buildDetailHarness());
    await tester.pumpAndSettle();

    expect(find.text('javascript:alert(1)'), findsOneWidget);
    expect(find.byIcon(Icons.open_in_new_rounded), findsNothing);
    await tester.tap(find.text('javascript:alert(1)'));
    await tester.pumpAndSettle();
    expect(launchedUris, isEmpty);
  });

  testWidgets(
    'keeps StatusChangeDialog open on offline failure and succeeds on retry',
    (tester) async {
      var shouldFail = true;
      var currentApp = _sampleApp();
      when(
        () => mockAppsRepo.getApplication(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => currentApp);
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
      when(() => mockAppsRepo.updateApplicationStatus('app-1', any()))
          .thenAnswer((_) async {
            if (shouldFail) throw const NetworkUnavailableException();
            currentApp = _sampleApp(status: ApplicationStatus.interview);
            return currentApp;
          });

      await tester.pumpWidget(buildDetailHarness());
      await tester.pumpAndSettle();

      await tester.tap(find.byTooltip('Change status'));
      await tester.pumpAndSettle();

      // Choose Interview status.
      await tester.tap(find.byType(DropdownButtonFormField<ApplicationStatus>));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Interview').last);
      await tester.pumpAndSettle();

      // First submit fails offline -> dialog remains open with error banner.
      await tester.tap(find.widgetWithText(FilledButton, 'Save'));
      await tester.pumpAndSettle();
      expect(find.text('Change status'), findsOneWidget);
      expect(
        find.textContaining("You're offline or the server is unreachable"),
        findsOneWidget,
      );

      // Retry after reconnect -> closes dialog and updates StatusChip.
      shouldFail = false;
      await tester.tap(find.widgetWithText(FilledButton, 'Save'));
      await tester.pumpAndSettle();
      expect(find.text('Status updated.'), findsOneWidget);
      expect(find.text('Interview'), findsOneWidget);
    },
  );

  testWidgets(
    'renders soft-deleted application banner, hides interview editing, and restores',
    (tester) async {
      final deletedSeed = _sampleApp(deletedAt: DateTime.utc(2026, 12, 20));
      final restored = _sampleApp();

      when(() => mockAppsRepo.restoreApplication('app-1'))
          .thenAnswer((_) async => restored);
      when(
        () => mockAppsRepo.getApplication(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => restored);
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

      await tester.pumpWidget(
        buildDetailHarness(initialApplication: deletedSeed),
      );
      await tester.pumpAndSettle();

      expect(
        find.text(
          'This application is deleted. Restore it to keep tracking it.',
        ),
        findsOneWidget,
      );
      expect(find.byTooltip('Restore application'), findsOneWidget);
      expect(find.byTooltip('Delete forever'), findsOneWidget);
      expect(find.byTooltip('Edit application'), findsNothing);
      expect(find.text('Add interview'), findsNothing);

      await tester.tap(find.byTooltip('Restore application'));
      await tester.pumpAndSettle();

      expect(find.text('Application restored.'), findsOneWidget);
      expect(find.byTooltip('Edit application'), findsOneWidget);
      expect(find.text('Add interview'), findsOneWidget);
    },
  );

  testWidgets('shows offline error state on cold failure and retries', (
    tester,
  ) async {
    var shouldFail = true;
    when(
      () => mockAppsRepo.getApplication(
        'app-1',
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async {
      if (shouldFail) throw const NetworkUnavailableException();
      return _sampleApp();
    });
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

    await tester.pumpWidget(buildDetailHarness());
    await tester.pumpAndSettle();

    expect(find.text('Failed to load application.'), findsOneWidget);
    expect(find.text('Try again'), findsOneWidget);

    shouldFail = false;
    await tester.tap(find.text('Try again'));
    await tester.pumpAndSettle();

    expect(find.text('Senior Flutter Engineer'), findsOneWidget);
  });

  testWidgets('renders cleanly at 200% text scale without overflow', (
    tester,
  ) async {
    tester.platformDispatcher.textScaleFactorTestValue = 2.0;
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);

    when(
      () => mockAppsRepo.getApplication(
        'app-1',
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer(
      (_) async => _sampleApp(
        company: 'Very Long International Technology Corporation Ltd',
        position: 'Principal Senior Staff Mobile Software Engineer',
        jobLocation: 'Bonifacio Global City, Taguig, Metro Manila, Philippines',
        companyWebsite: 'https://careers.international-tech-corp.example.com',
      ),
    );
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
    ).thenAnswer((_) async => const []);

    await tester.pumpWidget(buildDetailHarness(deviceTimezone: 'Asia/Manila'));
    await tester.pumpAndSettle();

    expect(
      find.text('Very Long International Technology Corporation Ltd'),
      findsNWidgets(2),
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets(
    'renders localized labels in Spanish, Filipino, Japanese, and Korean',
    (tester) async {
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

      final expectedByLocale = <Locale, String>{
        const Locale('es'): 'Historial de estados',
        const Locale('fil'): 'Kasaysayan ng katayuan',
        const Locale('ja'): 'ステータス履歴',
        const Locale('ko'): '상태 이력',
      };

      for (final entry in expectedByLocale.entries) {
        await tester.pumpWidget(buildDetailHarness(locale: entry.key));
        await tester.pumpAndSettle();
        expect(find.text(entry.value), findsOneWidget);
      }
    },
  );

  testWidgets(
    'validates interview form, preserves edits on offline error, and deletes interview',
    (tester) async {
      var shouldFailUpdate = true;
      final existing = _sampleInterview(
        id: 'int-1',
        type: InterviewType.technical,
        scheduledAt: DateTime.utc(2026, 10, 30, 14, 0),
        timezone: 'America/New_York',
        location: 'Google Meet',
        notes: 'Initial prep',
      );
      final updated = _sampleInterview(
        id: 'int-1',
        type: InterviewType.technical,
        scheduledAt: DateTime.utc(2026, 10, 30, 14, 0),
        timezone: 'America/New_York',
        location: 'Zoom',
        notes: 'Updated prep notes',
      );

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
      ).thenAnswer((_) async => [existing]);
      when(
        () => mockAppsRepo.listStatusChangelogs(
          'app-1',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((_) async => const []);
      when(() => mockInterviewsRepo.updateInterview('app-1', 'int-1', any()))
          .thenAnswer((_) async {
            if (shouldFailUpdate) throw const NetworkUnavailableException();
            return updated;
          });
      when(() => mockInterviewsRepo.deleteInterview('app-1', 'int-1'))
          .thenAnswer((_) async {});

      await tester.pumpWidget(
        buildDetailHarness(deviceTimezone: 'Asia/Manila'),
      );
      await tester.pumpAndSettle();

      // Open Add Interview and submit without date/time -> validation error.
      await tester.scrollUntilVisible(
        find.text('Add'),
        200,
        scrollable: find.byType(Scrollable).first,
      );
      await tester.tap(find.text('Add'));
      await tester.pumpAndSettle();
      await tester.tap(find.widgetWithText(FilledButton, 'Add interview'));
      await tester.pumpAndSettle();
      expect(find.text('Scheduled date & time is required.'), findsOneWidget);
      await tester.tap(find.widgetWithText(OutlinedButton, 'Cancel'));
      await tester.pumpAndSettle();

      // Open Edit Interview -> prefilled with existing wall-clock values.
      await tester.tap(find.byTooltip('Edit Technical interview'));
      await tester.pumpAndSettle();
      expect(find.text('Edit Interview'), findsOneWidget);

      await tester.enterText(
        find.widgetWithText(TextField, 'Location'),
        'Zoom',
      );
      await tester.enterText(
        find.widgetWithText(TextField, 'Notes'),
        'Updated prep notes',
      );

      // Fail offline -> sheet stays open with typed values preserved.
      await tester.tap(find.widgetWithText(FilledButton, 'Save changes'));
      await tester.pumpAndSettle();
      expect(find.text('Edit Interview'), findsOneWidget);
      expect(
        find.textContaining("You're offline or the server is unreachable"),
        findsOneWidget,
      );
      expect(find.text('Updated prep notes'), findsOneWidget);

      // Retry after reconnect -> saves and updates card.
      shouldFailUpdate = false;
      await tester.tap(find.widgetWithText(FilledButton, 'Save changes'));
      await tester.pumpAndSettle();
      expect(find.text('Interview updated.'), findsOneWidget);
      expect(find.text('Zoom'), findsOneWidget);

      // Delete interview -> removes card and shows snackbar.
      await tester.tap(find.byTooltip('Delete Technical interview'));
      await tester.pumpAndSettle();
      expect(find.text('Interview removed.'), findsOneWidget);
      expect(find.text('No interviews yet'), findsOneWidget);
    },
  );
}

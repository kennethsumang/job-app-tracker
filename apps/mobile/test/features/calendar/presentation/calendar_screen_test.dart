import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/app.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/application/applications_cache.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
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
  String id = 'app-cal-1',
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
    appliedAt: appliedAt ?? DateTime.utc(2026, 12, 10, 12, 0),
    createdAt: ts,
    updatedAt: ts,
  );
}

JobApplicationInterview _sampleInterview({
  String id = 'int-cal-1',
  String applicationId = 'app-cal-1',
  DateTime? scheduledAt,
  String? timezone = 'UTC',
  String? location = 'Google Meet',
  String? notes = 'Prepare system design notes',
}) {
  return JobApplicationInterview(
    id: id,
    applicationId: applicationId,
    type: InterviewType.technical,
    scheduledAt: scheduledAt ?? DateTime.utc(2026, 12, 15, 16, 0),
    timezone: timezone,
    location: location,
    notes: notes,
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
  late DateTime fixedNowUtc;

  const sampleUser = AuthUser(
    id: 'user-1',
    email: 'ada@example.com',
    name: 'Ada Lovelace',
    emailVerified: true,
    defaultCurrency: 'USD',
  );

  setUpAll(() async {
    DateFormatter.initialize();
    await initializeDateFormatting('en');
    registerFallbackValue(const ApplicationFilters());
    registerFallbackValue(CancelToken());
  });

  setUp(() async {
    mockAuthRepo = _MockAuthRepository();
    mockAppsRepo = _MockApplicationsRepository();
    mockInterviewsRepo = _MockInterviewsRepository();
    connectivityController =
        StreamController<List<ConnectivityResult>>.broadcast();
    isInternetReachable = true;
    fixedNowUtc = DateTime.utc(2026, 12, 24, 7, 0);
    SharedPreferences.setMockInitialValues({});
    prefs = await SharedPreferences.getInstance();

    when(
      () => mockAuthRepo.getCurrentSession(),
    ).thenAnswer((_) async => sampleUser);
    when(() => mockAuthRepo.signOut()).thenAnswer((_) async {});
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
    when(
      () => mockAppsRepo.listApplications(
        filters: any(named: 'filters'),
        page: any(named: 'page'),
        limit: any(named: 'limit'),
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => const PaginatedApplications(data: [], count: 0));
    when(
      () => mockAppsRepo.listStatusChangelogs(
        any(),
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => const []);
    when(
      () => mockInterviewsRepo.listApplicationInterviews(
        any(),
        cancelToken: any(named: 'cancelToken'),
      ),
    ).thenAnswer((_) async => const []);
  });

  tearDown(() async {
    await connectivityController.close();
  });

  Widget buildApp({String deviceTimezone = 'UTC'}) {
    return ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        authRepositoryProvider.overrideWithValue(mockAuthRepo),
        applicationsRepositoryProvider.overrideWithValue(mockAppsRepo),
        interviewsRepositoryProvider.overrideWithValue(mockInterviewsRepo),
        applicationsClockProvider.overrideWithValue(() => fixedNowUtc),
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

  Future<void> openCalendarTab(WidgetTester tester) async {
    await tester.pumpAndSettle();
    await tester.tap(find.text('Calendar'));
    await tester.pumpAndSettle();
  }

  group('CalendarScreen', () {
    testWidgets(
      'renders month grid, opens day detail dialog for interview/applied/empty days, and navigates to application detail',
      (tester) async {
        final app = _sampleApp();
        final interview = _sampleInterview();

        when(
          () => mockAppsRepo.listApplicationsAppliedInRange(
            appliedFromWallClock: any(named: 'appliedFromWallClock'),
            appliedToWallClock: any(named: 'appliedToWallClock'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [app]);
        when(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [interview]);
        when(
          () => mockAppsRepo.getApplication(
            'app-cal-1',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => app);

        await tester.pumpWidget(buildApp(deviceTimezone: 'UTC'));
        await openCalendarTab(tester);

        expect(find.text('December 2026'), findsOneWidget);

        // Tap Dec 15 (has the 16:00 UTC Technical interview).
        await tester.tap(
          find.bySemanticsLabel(RegExp(r'December 15, 2026, 1 event')),
        );
        await tester.pumpAndSettle();

        expect(find.text('Technical Interview'), findsOneWidget);
        expect(find.text('Globex — Staff Engineer'), findsOneWidget);
        expect(find.text('Google Meet'), findsOneWidget);
        expect(find.text('Prepare system design notes'), findsOneWidget);

        // Tap the event row to navigate to ApplicationDetailScreen.
        await tester.tap(find.text('Globex — Staff Engineer'));
        await tester.pumpAndSettle();

        expect(find.byTooltip('Back to applications'), findsOneWidget);
        expect(find.text('Globex'), findsWidgets);
        expect(find.text('Staff Engineer'), findsWidgets);
      },
    );

    testWidgets(
      'navigates Previous / Next / Today months and displays empty day dialog',
      (tester) async {
        when(
          () => mockAppsRepo.listApplicationsAppliedInRange(
            appliedFromWallClock: any(named: 'appliedFromWallClock'),
            appliedToWallClock: any(named: 'appliedToWallClock'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => const []);
        when(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => const []);

        await tester.pumpWidget(buildApp(deviceTimezone: 'UTC'));
        await openCalendarTab(tester);

        expect(find.text('December 2026'), findsOneWidget);

        // Tap Next month -> January 2027.
        await tester.tap(find.byTooltip('Next month'));
        await tester.pumpAndSettle();
        expect(find.text('January 2027'), findsOneWidget);

        // Tap Today -> back to December 2026.
        await tester.tap(find.text('Today'));
        await tester.pumpAndSettle();
        expect(find.text('December 2026'), findsOneWidget);

        // Tap an empty day (Dec 24, Today) -> shows empty dialog message.
        final dec24Finder = find.bySemanticsLabel(
          RegExp(r'December 24, 2026, Today, no events'),
        );
        await tester.ensureVisible(dec24Finder);
        await tester.pumpAndSettle();
        await tester.tap(dec24Finder);
        await tester.pumpAndSettle();
        expect(find.text('No events on this day.'), findsOneWidget);
      },
    );

    testWidgets(
      'shows non-blocking offline card while keeping month grid usable and recovers on retry',
      (tester) async {
        isInternetReachable = false;

        when(
          () => mockAppsRepo.listApplicationsAppliedInRange(
            appliedFromWallClock: any(named: 'appliedFromWallClock'),
            appliedToWallClock: any(named: 'appliedToWallClock'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [_sampleApp()]);
        when(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => const []);

        await tester.pumpWidget(buildApp(deviceTimezone: 'UTC'));
        await openCalendarTab(tester);

        // Offline error card is shown, and the month grid remains visible.
        expect(find.text('December 2026'), findsOneWidget);
        expect(find.text('Try again'), findsOneWidget);

        // Restore internet and tap Try again.
        isInternetReachable = true;
        await tester.tap(find.text('Try again'));
        await tester.pumpAndSettle();

        expect(find.text('Try again'), findsNothing);
        expect(
          find.bySemanticsLabel(RegExp(r'December 10, 2026, 1 event')),
          findsOneWidget,
        );
      },
    );

    testWidgets(
      'renders without overflow at 320dp narrow phone width and 2.0x text scale',
      (tester) async {
        tester.view.physicalSize = const Size(320, 700);
        tester.view.devicePixelRatio = 1.0;
        addTearDown(() {
          tester.view.resetPhysicalSize();
          tester.view.resetDevicePixelRatio();
        });

        when(
          () => mockAppsRepo.listApplicationsAppliedInRange(
            appliedFromWallClock: any(named: 'appliedFromWallClock'),
            appliedToWallClock: any(named: 'appliedToWallClock'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [_sampleApp()]);
        when(
          () => mockInterviewsRepo.listInterviewsInRange(
            fromUtc: any(named: 'fromUtc'),
            toUtc: any(named: 'toUtc'),
            timezone: any(named: 'timezone'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer((_) async => [_sampleInterview()]);

        await tester.pumpWidget(
          MediaQuery(
            data: const MediaQueryData(
              size: Size(320, 700),
              textScaler: TextScaler.linear(2.0),
            ),
            child: buildApp(deviceTimezone: 'UTC'),
          ),
        );
        await openCalendarTab(tester);

        expect(tester.takeException(), isNull);
        expect(find.text('December 2026'), findsOneWidget);
      },
    );
  });
}

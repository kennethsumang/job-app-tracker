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
  );

  setUpAll(() {
    registerFallbackValue(const ApplicationFilters());
    registerFallbackValue(CancelToken());
  });

  setUp(() async {
    mockAuthRepo = _MockAuthRepository();
    mockAppsRepo = _MockApplicationsRepository();
    mockInterviewsRepo = _MockInterviewsRepository();
    SharedPreferences.setMockInitialValues({});
    prefs = await SharedPreferences.getInstance();

    when(() => mockAuthRepo.getCurrentSession()).thenAnswer((_) async => null);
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

  Widget buildTestApp({bool isOnline = true}) {
    return ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        authRepositoryProvider.overrideWithValue(mockAuthRepo),
        applicationsRepositoryProvider.overrideWithValue(mockAppsRepo),
        interviewsRepositoryProvider.overrideWithValue(mockInterviewsRepo),
        connectivityChangesProvider.overrideWithValue(
          const Stream<List<ConnectivityResult>>.empty(),
        ),
        internetReachabilityCheckProvider.overrideWithValue(
          () async => isOnline,
        ),
      ],
      child: const JobAppTrackerApp(),
    );
  }

  testWidgets(
    'renders Google Sign-In UI mirroring React LoginPage and toggles ES locale',
    (tester) async {
      await tester.pumpWidget(buildTestApp());
      await tester.pumpAndSettle();

      expect(find.text('Job App Tracker'), findsOneWidget);
      expect(
        find.text('Sign in to manage your job applications'),
        findsOneWidget,
      );
      expect(find.text('Continue with Google'), findsOneWidget);
      expect(
        find.text('Sign in or create an account automatically with Google.'),
        findsOneWidget,
      );
      expect(find.byIcon(Icons.work_outline_rounded), findsOneWidget);

      // Switch language to Spanish via AuthShell dropdown
      await tester.tap(find.byType(DropdownButton<String>));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Español').last);
      await tester.pumpAndSettle();

      expect(find.text('Continuar con Google'), findsOneWidget);
      expect(
        find.text('Inicia sesión para gestionar tus solicitudes de empleo'),
        findsOneWidget,
      );
    },
  );

  testWidgets(
    'shows loading state, prevents double-tap, and routes to /app on sign-in',
    (tester) async {
      final completer = Completer<AuthUser>();
      when(() => mockAuthRepo.signInWithGoogle())
          .thenAnswer((_) => completer.future);

      await tester.pumpWidget(buildTestApp());
      await tester.pumpAndSettle();

      await tester.tap(find.text('Continue with Google'));
      await tester.pump();

      expect(find.text('Redirecting to Google…'), findsOneWidget);
      expect(find.byType(CircularProgressIndicator), findsOneWidget);

      // Duplicate tap while submitting should be ignored
      await tester.tap(find.text('Redirecting to Google…'));
      await tester.pump();
      verify(() => mockAuthRepo.signInWithGoogle()).called(1);

      // Complete sign-in -> GoRouter navigates to authenticated shell
      completer.complete(sampleUser);
      await tester.pumpAndSettle();

      expect(find.text('Job Tracker'), findsOneWidget);
      expect(find.text('Welcome back!'), findsOneWidget);

      // Navigate to Settings tab and Sign Out -> returns to /sign-in
      await tester.tap(find.text('Settings'));
      await tester.pumpAndSettle();
      expect(find.text('Ada Lovelace'), findsOneWidget);

      await tester.tap(find.text('Sign Out'));
      await tester.pumpAndSettle();

      expect(find.text('Continue with Google'), findsOneWidget);
    },
  );

  testWidgets(
    'resets cleanly with no error banner when user dismisses browser sheet',
    (tester) async {
      when(() => mockAuthRepo.signInWithGoogle())
          .thenThrow(const AuthCancelledException());

      await tester.pumpWidget(buildTestApp());
      await tester.pumpAndSettle();

      await tester.tap(find.text('Continue with Google'));
      await tester.pumpAndSettle();

      expect(find.text('Continue with Google'), findsOneWidget);
      expect(find.byIcon(Icons.error_outline_rounded), findsNothing);
    },
  );

  testWidgets(
    'shows humanized ErrorBanner when tapping Sign-In while offline',
    (tester) async {
      await tester.pumpWidget(buildTestApp(isOnline: false));
      await tester.pumpAndSettle();

      expect(
        find.text("You're offline. Check your internet connection."),
        findsOneWidget,
      );

      await tester.tap(find.text('Continue with Google'));
      await tester.pumpAndSettle();

      expect(
        find.text(
          'Unable to reach the server. Please check your internet connection and try again.',
        ),
        findsOneWidget,
      );
      verifyNever(() => mockAuthRepo.signInWithGoogle());
    },
  );
}

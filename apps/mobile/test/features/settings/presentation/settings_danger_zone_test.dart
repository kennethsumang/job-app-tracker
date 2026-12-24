import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/l10n/app_localizations.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/core/widgets/app_shell_screen.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/settings/data/models/user_settings.dart';
import 'package:mobile/features/settings/data/settings_repository.dart';
import 'package:mocktail/mocktail.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _MockSettingsRepository extends Mock implements SettingsRepository {}

class _MockAuthRepository extends Mock implements AuthRepository {}

const _testUser = AuthUser(
  id: 'user-1',
  email: 'ada@example.com',
  name: 'Ada Lovelace',
  defaultCurrency: 'USD',
);

class _FakeAuthNotifier extends AuthNotifier {
  int setAuthenticatedCalls = 0;

  @override
  AuthState build() => const AuthAuthenticated(_testUser);

  @override
  void setAuthenticated(AuthUser user) {
    setAuthenticatedCalls++;
    super.setAuthenticated(user);
  }
}

void main() {
  late _MockSettingsRepository mockSettingsRepo;
  late _MockAuthRepository mockAuthRepo;
  late _FakeAuthNotifier fakeAuthNotifier;
  late SharedPreferences prefs;

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    prefs = await SharedPreferences.getInstance();
    mockSettingsRepo = _MockSettingsRepository();
    mockAuthRepo = _MockAuthRepository();
    fakeAuthNotifier = _FakeAuthNotifier();

    when(() => mockSettingsRepo.getSettings()).thenAnswer(
      (_) async => const UserSettings(
        language: 'en',
        defaultCurrency: 'USD',
        emailNotifications: true,
      ),
    );
  });

  Widget buildSubject() {
    return ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        authNotifierProvider.overrideWith(() => fakeAuthNotifier),
        authRepositoryProvider.overrideWithValue(mockAuthRepo),
        settingsRepositoryProvider.overrideWithValue(mockSettingsRepo),
      ],
      child: const MaterialApp(
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        home: Scaffold(body: SettingsPlaceholderTab()),
      ),
    );
  }

  Future<void> openDeleteDialog(WidgetTester tester) async {
    await tester.pumpWidget(buildSubject());
    await tester.pumpAndSettle();

    final deleteTile = find.text('Delete All Data');
    await tester.scrollUntilVisible(
      deleteTile,
      200,
      scrollable: find.byType(Scrollable).first,
    );
    await tester.pumpAndSettle();

    expect(find.text('DANGER ZONE'), findsOneWidget);
    expect(deleteTile, findsOneWidget);

    await tester.tap(deleteTile);
    await tester.pumpAndSettle();

    expect(find.text('Delete All Data?'), findsOneWidget);
  }

  testWidgets('cancels Delete All Data dialog without calling API', (
    tester,
  ) async {
    await openDeleteDialog(tester);

    await tester.tap(find.text('Cancel'));
    await tester.pumpAndSettle();

    expect(find.text('Delete All Data?'), findsNothing);
    verifyNever(() => mockSettingsRepo.deleteAllUserData());
  });

  testWidgets(
    'sends confirmation email, closes dialog, and shows success snackbar',
    (tester) async {
      final completer = Completer<String>();
      when(
        () => mockSettingsRepo.deleteAllUserData(),
      ).thenAnswer((_) => completer.future);

      await openDeleteDialog(tester);

      await tester.tap(find.text('Send Confirmation Email'));
      await tester.pump();

      expect(find.text('Sending…'), findsOneWidget);

      completer.complete('Verification email sent');
      await tester.pumpAndSettle();

      verify(() => mockSettingsRepo.deleteAllUserData()).called(1);
      expect(find.text('Delete All Data?'), findsNothing);
      expect(
        find.text('Check your email to confirm account deletion.'),
        findsOneWidget,
      );
    },
  );

  testWidgets('keeps dialog open and shows throttle warning on HTTP 429', (
    tester,
  ) async {
    when(
      () => mockSettingsRepo.deleteAllUserData(),
    ).thenThrow(const RateLimitedException());

    await openDeleteDialog(tester);

    await tester.tap(find.text('Send Confirmation Email'));
    await tester.pumpAndSettle();

    expect(find.text('Delete All Data?'), findsOneWidget);
    expect(
      find.text('Too many attempts. Please wait before trying again.'),
      findsOneWidget,
    );
  });

  testWidgets(
    'prompts for Google re-authentication on HTTP 403 and allows retrying',
    (tester) async {
      var callCount = 0;
      when(() => mockSettingsRepo.deleteAllUserData()).thenAnswer((_) async {
        callCount++;
        if (callCount == 1) {
          throw const UnexpectedApiException('Fresh session required', statusCode: 403);
        }
        return 'Verification email sent';
      });
      when(
        () => mockAuthRepo.signInWithGoogle(),
      ).thenAnswer((_) async => _testUser);

      await openDeleteDialog(tester);

      await tester.tap(find.text('Send Confirmation Email'));
      await tester.pumpAndSettle();

      expect(find.text('Delete All Data?'), findsOneWidget);
      expect(
        find.text(
          "For your security, please confirm it's you by signing in with Google again. You will return here to finish the request.",
        ),
        findsOneWidget,
      );
      expect(find.text('Verify with Google'), findsOneWidget);

      await tester.tap(find.text('Verify with Google'));
      await tester.pumpAndSettle();

      verify(() => mockAuthRepo.signInWithGoogle()).called(1);
      expect(fakeAuthNotifier.setAuthenticatedCalls, 1);
      expect(find.text('Send Confirmation Email'), findsOneWidget);

      await tester.tap(find.text('Send Confirmation Email'));
      await tester.pumpAndSettle();

      verify(() => mockSettingsRepo.deleteAllUserData()).called(2);
      expect(find.text('Delete All Data?'), findsNothing);
      expect(
        find.text('Check your email to confirm account deletion.'),
        findsOneWidget,
      );
    },
  );

  testWidgets('shows inline error if Google re-authentication fails', (
    tester,
  ) async {
    when(() => mockSettingsRepo.deleteAllUserData()).thenThrow(
      const UnexpectedApiException('Fresh session required', statusCode: 403),
    );
    when(
      () => mockAuthRepo.signInWithGoogle(),
    ).thenThrow(const NetworkUnavailableException());

    await openDeleteDialog(tester);

    await tester.tap(find.text('Send Confirmation Email'));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Verify with Google'));
    await tester.pumpAndSettle();

    expect(find.text('Delete All Data?'), findsOneWidget);
    expect(
      find.text('Could not start Google verification. Please try again.'),
      findsOneWidget,
    );
    expect(find.text('Verify with Google'), findsOneWidget);
  });

  testWidgets('keeps reauth state without error when Google sign-in is cancelled', (
    tester,
  ) async {
    when(() => mockSettingsRepo.deleteAllUserData()).thenThrow(
      const UnexpectedApiException('Fresh session required', statusCode: 403),
    );
    when(
      () => mockAuthRepo.signInWithGoogle(),
    ).thenThrow(const AuthCancelledException());

    await openDeleteDialog(tester);

    await tester.tap(find.text('Send Confirmation Email'));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Verify with Google'));
    await tester.pumpAndSettle();

    expect(find.text('Delete All Data?'), findsOneWidget);
    expect(find.text('Verify with Google'), findsOneWidget);
    expect(
      find.text('Could not start Google verification. Please try again.'),
      findsNothing,
    );
  });

  testWidgets(
    'closes dialog and shows error snackbar on unexpected delete failure',
    (tester) async {
      when(
        () => mockSettingsRepo.deleteAllUserData(),
      ).thenThrow(const NetworkUnavailableException());

      await openDeleteDialog(tester);

      await tester.tap(find.text('Send Confirmation Email'));
      await tester.pumpAndSettle();

      expect(find.text('Delete All Data?'), findsNothing);
      expect(
        find.text('Failed to send account deletion confirmation email.'),
        findsOneWidget,
      );
    },
  );
}

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/l10n/app_localizations.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/core/widgets/app_shell_screen.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/settings/data/models/user_settings.dart';
import 'package:mobile/features/settings/data/settings_repository.dart';
import 'package:mocktail/mocktail.dart';
import 'package:shared_preferences/shared_preferences.dart';

class _MockSettingsRepository extends Mock implements SettingsRepository {}

class _FakeAuthNotifier extends AuthNotifier {
  @override
  AuthState build() => const AuthAuthenticated(
    AuthUser(
      id: 'user-1',
      email: 'ada@example.com',
      name: 'Ada Lovelace',
      defaultCurrency: 'USD',
    ),
  );
}

void main() {
  late _MockSettingsRepository mockRepo;
  late SharedPreferences prefs;

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    prefs = await SharedPreferences.getInstance();
    mockRepo = _MockSettingsRepository();
  });

  Widget buildSubject() {
    return ProviderScope(
      overrides: [
        sharedPreferencesProvider.overrideWithValue(prefs),
        authNotifierProvider.overrideWith(_FakeAuthNotifier.new),
        settingsRepositoryProvider.overrideWithValue(mockRepo),
      ],
      child: const MaterialApp(
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        home: Scaffold(body: SettingsPlaceholderTab()),
      ),
    );
  }

  testWidgets('displays loaded default currency', (tester) async {
    when(() => mockRepo.getSettings()).thenAnswer(
      (_) async => const UserSettings(
        language: 'en',
        defaultCurrency: 'USD',
        emailNotifications: true,
      ),
    );

    await tester.pumpWidget(buildSubject());
    await tester.pumpAndSettle();

    expect(find.text('Currency'), findsOneWidget);
    expect(find.text('USD'), findsOneWidget);
  });

  testWidgets('opens searchable picker and updates currency', (tester) async {
    when(() => mockRepo.getSettings()).thenAnswer(
      (_) async => const UserSettings(
        language: 'en',
        defaultCurrency: 'USD',
        emailNotifications: true,
      ),
    );
    when(() => mockRepo.updateSettings(defaultCurrency: 'EUR')).thenAnswer(
      (_) async => const UserSettings(
        language: 'en',
        defaultCurrency: 'EUR',
        emailNotifications: true,
      ),
    );

    await tester.pumpWidget(buildSubject());
    await tester.pumpAndSettle();

    await tester.tap(find.text('Currency'));
    await tester.pumpAndSettle();

    expect(find.text('Select Currency'), findsOneWidget);

    await tester.enterText(find.byType(TextField), 'zz');
    await tester.pumpAndSettle();
    expect(find.text('No results'), findsOneWidget);

    await tester.enterText(find.byType(TextField), 'eur');
    await tester.pumpAndSettle();
    await tester.tap(find.text('EUR'));
    await tester.pumpAndSettle();

    verify(() => mockRepo.updateSettings(defaultCurrency: 'EUR')).called(1);
    expect(find.text('EUR'), findsOneWidget);
    expect(find.text('Currency updated.'), findsOneWidget);
  });

  testWidgets('shows error snackbar when currency update fails', (
    tester,
  ) async {
    when(() => mockRepo.getSettings()).thenAnswer(
      (_) async => const UserSettings(
        language: 'en',
        defaultCurrency: 'USD',
        emailNotifications: true,
      ),
    );
    when(
      () => mockRepo.updateSettings(defaultCurrency: 'JPY'),
    ).thenThrow(const NetworkUnavailableException());

    await tester.pumpWidget(buildSubject());
    await tester.pumpAndSettle();

    await tester.tap(find.text('Currency'));
    await tester.pumpAndSettle();

    await tester.enterText(find.byType(TextField), 'jpy');
    await tester.pumpAndSettle();
    await tester.tap(find.text('JPY'));
    await tester.pumpAndSettle();

    expect(find.text('Failed to update currency.'), findsOneWidget);
    expect(find.text('USD'), findsOneWidget);
  });

  testWidgets('shows load error and retries on tap', (tester) async {
    var failLoad = true;
    when(() => mockRepo.getSettings()).thenAnswer((_) async {
      if (failLoad) {
        throw const NetworkUnavailableException();
      }
      return const UserSettings(
        language: 'en',
        defaultCurrency: 'PHP',
        emailNotifications: true,
      );
    });

    await tester.pumpWidget(buildSubject());
    await tester.pumpAndSettle();

    expect(find.text('Failed to load currency. Tap to retry.'), findsOneWidget);

    failLoad = false;
    await tester.tap(find.text('Currency'));
    await tester.pumpAndSettle();

    expect(find.text('PHP'), findsOneWidget);
    verify(() => mockRepo.getSettings()).called(2);
  });

  testWidgets('opens salary period picker and updates default salary period', (
    tester,
  ) async {
    when(() => mockRepo.getSettings()).thenAnswer(
      (_) async => const UserSettings(
        language: 'en',
        defaultCurrency: 'USD',
        defaultSalaryPeriod: SalaryPeriod.monthly,
        emailNotifications: true,
      ),
    );
    when(
      () => mockRepo.updateSettings(defaultSalaryPeriod: SalaryPeriod.annual),
    ).thenAnswer(
      (_) async => const UserSettings(
        language: 'en',
        defaultCurrency: 'USD',
        defaultSalaryPeriod: SalaryPeriod.annual,
        emailNotifications: true,
      ),
    );

    await tester.pumpWidget(buildSubject());
    await tester.pumpAndSettle();

    expect(find.text('Default salary period'), findsOneWidget);
    expect(find.text('Monthly'), findsOneWidget);

    await tester.tap(find.text('Default salary period'));
    await tester.pumpAndSettle();

    expect(find.text('Select Default Salary Period'), findsOneWidget);

    await tester.tap(find.text('Annual'));
    await tester.pumpAndSettle();

    verify(
      () => mockRepo.updateSettings(defaultSalaryPeriod: SalaryPeriod.annual),
    ).called(1);
    expect(find.text('Annual'), findsOneWidget);
    expect(find.text('Default salary period updated.'), findsOneWidget);
  });
}

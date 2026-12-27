import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/data/models/auth_user.dart';
import 'package:mobile/features/settings/application/settings_notifier.dart';
import 'package:mobile/features/settings/data/models/user_settings.dart';
import 'package:mobile/features/settings/data/settings_repository.dart';
import 'package:mocktail/mocktail.dart';

class _MockSettingsRepository extends Mock implements SettingsRepository {}

class _FakeAuthNotifier extends AuthNotifier {
  _FakeAuthNotifier(this._initialState);

  final AuthState _initialState;

  @override
  AuthState build() => _initialState;

  void setAuthState(AuthState next) {
    state = next;
  }
}

void main() {
  const sampleUser = AuthUser(
    id: 'user-1',
    email: 'ada@example.com',
    name: 'Ada Lovelace',
  );
  const initialSettings = UserSettings(
    language: 'en',
    defaultCurrency: 'PHP',
    emailNotifications: true,
  );

  late _MockSettingsRepository mockRepo;

  setUp(() {
    mockRepo = _MockSettingsRepository();
  });

  ProviderContainer createContainer(AuthState authState) {
    final container = ProviderContainer(
      overrides: [
        authNotifierProvider.overrideWith(() => _FakeAuthNotifier(authState)),
        settingsRepositoryProvider.overrideWithValue(mockRepo),
      ],
    );
    addTearDown(container.dispose);
    container.listen(settingsProvider, (_, _) {});
    return container;
  }

  test('loads settings automatically when authenticated', () async {
    when(() => mockRepo.getSettings()).thenAnswer((_) async => initialSettings);

    final container = createContainer(const AuthAuthenticated(sampleUser));
    expect(container.read(settingsProvider).isLoading, isTrue);

    await pumpEventQueue();

    final state = container.read(settingsProvider);
    expect(state.isLoading, isFalse);
    expect(state.settings, initialSettings);
    expect(state.loadError, isNull);
    verify(() => mockRepo.getSettings()).called(1);
  });

  test('does not fetch settings when unauthenticated', () async {
    final container = createContainer(const AuthUnauthenticated());

    await pumpEventQueue();

    final state = container.read(settingsProvider);
    expect(state.isLoading, isFalse);
    expect(state.settings, isNull);
    verifyNever(() => mockRepo.getSettings());
  });

  test('updateDefaultCurrency updates state on success', () async {
    const updatedSettings = UserSettings(
      language: 'en',
      defaultCurrency: 'EUR',
      emailNotifications: true,
    );
    when(() => mockRepo.getSettings()).thenAnswer((_) async => initialSettings);
    when(
      () => mockRepo.updateSettings(defaultCurrency: 'EUR'),
    ).thenAnswer((_) async => updatedSettings);

    final container = createContainer(const AuthAuthenticated(sampleUser));
    await pumpEventQueue();

    final error = await container
        .read(settingsProvider.notifier)
        .updateDefaultCurrency('EUR');

    expect(error, isNull);
    expect(container.read(settingsProvider).settings, updatedSettings);
    expect(container.read(settingsProvider).isUpdating, isFalse);
  });

  test('updateDefaultCurrency is a no-op when value is unchanged', () async {
    when(() => mockRepo.getSettings()).thenAnswer((_) async => initialSettings);

    final container = createContainer(const AuthAuthenticated(sampleUser));
    await pumpEventQueue();

    final error = await container
        .read(settingsProvider.notifier)
        .updateDefaultCurrency('PHP');

    expect(error, isNull);
    verifyNever(
      () => mockRepo.updateSettings(defaultCurrency: any(named: 'defaultCurrency')),
    );
  });

  test('updateDefaultCurrency preserves previous currency on failure', () async {
    when(() => mockRepo.getSettings()).thenAnswer((_) async => initialSettings);
    when(
      () => mockRepo.updateSettings(defaultCurrency: 'JPY'),
    ).thenThrow(const NetworkUnavailableException());

    final container = createContainer(const AuthAuthenticated(sampleUser));
    await pumpEventQueue();

    final error = await container
        .read(settingsProvider.notifier)
        .updateDefaultCurrency('JPY');

    expect(error, isA<NetworkUnavailableException>());
    expect(container.read(settingsProvider).settings, initialSettings);
    expect(container.read(settingsProvider).isUpdating, isFalse);
  });

  test('updateDefaultSalaryPeriod updates state on success', () async {
    const updatedSettings = UserSettings(
      language: 'en',
      defaultCurrency: 'PHP',
      defaultSalaryPeriod: SalaryPeriod.annual,
      emailNotifications: true,
    );
    when(() => mockRepo.getSettings()).thenAnswer((_) async => initialSettings);
    when(
      () => mockRepo.updateSettings(defaultSalaryPeriod: SalaryPeriod.annual),
    ).thenAnswer((_) async => updatedSettings);

    final container = createContainer(const AuthAuthenticated(sampleUser));
    await pumpEventQueue();

    final error = await container
        .read(settingsProvider.notifier)
        .updateDefaultSalaryPeriod(SalaryPeriod.annual);

    expect(error, isNull);
    expect(container.read(settingsProvider).settings, updatedSettings);
    expect(container.read(settingsProvider).isUpdating, isFalse);
  });

  test('records loadError and supports retry via loadSettings', () async {
    var shouldFail = true;
    when(() => mockRepo.getSettings()).thenAnswer((_) async {
      if (shouldFail) {
        throw const NetworkUnavailableException();
      }
      return initialSettings;
    });

    final container = createContainer(const AuthAuthenticated(sampleUser));
    await pumpEventQueue();

    expect(
      container.read(settingsProvider).loadError,
      isA<NetworkUnavailableException>(),
    );
    expect(container.read(settingsProvider).settings, isNull);

    shouldFail = false;
    await container.read(settingsProvider.notifier).loadSettings();

    expect(container.read(settingsProvider).loadError, isNull);
    expect(container.read(settingsProvider).settings, initialSettings);
  });

  test('ignores in-flight update when user changes', () async {
    final completer = Completer<UserSettings>();
    when(() => mockRepo.getSettings()).thenAnswer((_) async => initialSettings);
    when(
      () => mockRepo.updateSettings(defaultCurrency: 'USD'),
    ).thenAnswer((_) => completer.future);

    final authNotifier = _FakeAuthNotifier(const AuthAuthenticated(sampleUser));
    final container = ProviderContainer(
      overrides: [
        authNotifierProvider.overrideWith(() => authNotifier),
        settingsRepositoryProvider.overrideWithValue(mockRepo),
      ],
    );
    addTearDown(container.dispose);
    container.listen(settingsProvider, (_, _) {});

    await pumpEventQueue();

    final updateFuture = container
        .read(settingsProvider.notifier)
        .updateDefaultCurrency('USD');
    expect(container.read(settingsProvider).isUpdating, isTrue);

    authNotifier.setAuthState(const AuthUnauthenticated());
    await pumpEventQueue();

    completer.complete(
      const UserSettings(
        language: 'en',
        defaultCurrency: 'USD',
        emailNotifications: true,
      ),
    );
    await updateFuture;
    expect(container.read(settingsProvider).settings, isNull);
    expect(container.read(settingsProvider).isUpdating, isFalse);
  });
}

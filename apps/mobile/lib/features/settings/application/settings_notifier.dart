import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/settings/data/models/user_settings.dart';
import 'package:mobile/features/settings/data/settings_repository.dart';

/// Immutable UI state for user settings.
class SettingsState {
  const SettingsState({
    this.settings,
    this.isLoading = false,
    this.isUpdating = false,
    this.loadError,
  });

  final UserSettings? settings;
  final bool isLoading;
  final bool isUpdating;
  final Object? loadError;

  SettingsState copyWith({
    UserSettings? settings,
    bool? isLoading,
    bool? isUpdating,
    Object? loadError,
    bool clearLoadError = false,
  }) {
    return SettingsState(
      settings: settings ?? this.settings,
      isLoading: isLoading ?? this.isLoading,
      isUpdating: isUpdating ?? this.isUpdating,
      loadError: clearLoadError ? null : (loadError ?? this.loadError),
    );
  }
}

/// Manages fetching and updating the authenticated user's settings.
class SettingsNotifier extends Notifier<SettingsState> {
  String? _userId;
  int _generation = 0;

  @override
  SettingsState build() {
    final userId = ref.watch(
      authNotifierProvider.select(
        (authState) => authState is AuthAuthenticated ? authState.user.id : null,
      ),
    );
    _userId = userId;
    final generation = ++_generation;

    if (userId == null) {
      return const SettingsState();
    }

    unawaited(Future<void>.microtask(() => _fetchSettings(generation)));
    return const SettingsState(isLoading: true);
  }

  /// Re-fetches the user's settings from `GET /api/settings`.
  Future<void> loadSettings() async {
    if (_userId == null || state.isLoading) return;
    final generation = ++_generation;
    state = state.copyWith(isLoading: true, clearLoadError: true);
    await _fetchSettings(generation);
  }

  Future<void> _fetchSettings(int generation) async {
    try {
      final fetched = await ref.read(settingsRepositoryProvider).getSettings();
      if (!ref.mounted || generation != _generation) return;
      state = state.copyWith(
        settings: fetched,
        isLoading: false,
        clearLoadError: true,
      );
    } catch (error) {
      if (!ref.mounted || generation != _generation) return;
      state = state.copyWith(
        isLoading: false,
        loadError: error,
      );
    }
  }

  /// Updates the user's default currency via `PATCH /api/settings`.
  ///
  /// Returns `null` when the update succeeds or is a no-op, or the caught
  /// error object when the update fails.
  Future<Object?> updateDefaultCurrency(String currency) async {
    if (_userId == null || state.isUpdating) return null;
    if (currency == state.settings?.defaultCurrency) return null;

    final generation = _generation;
    state = state.copyWith(isUpdating: true);
    try {
      final updated = await ref
          .read(settingsRepositoryProvider)
          .updateSettings(defaultCurrency: currency);
      if (!ref.mounted || generation != _generation) return null;
      state = state.copyWith(
        settings: updated,
        isUpdating: false,
        clearLoadError: true,
      );
      return null;
    } catch (error) {
      if (!ref.mounted || generation != _generation) return error;
      state = state.copyWith(isUpdating: false);
      return error;
    }
  }

  /// Updates the user's default salary period via `PATCH /api/settings`.
  ///
  /// Returns `null` when the update succeeds or is a no-op, or the caught
  /// error object when the update fails.
  Future<Object?> updateDefaultSalaryPeriod(SalaryPeriod period) async {
    if (_userId == null || state.isUpdating) return null;
    if (period == state.settings?.defaultSalaryPeriod) return null;

    final generation = _generation;
    state = state.copyWith(isUpdating: true);
    try {
      final updated = await ref
          .read(settingsRepositoryProvider)
          .updateSettings(defaultSalaryPeriod: period);
      if (!ref.mounted || generation != _generation) return null;
      state = state.copyWith(
        settings: updated,
        isUpdating: false,
        clearLoadError: true,
      );
      return null;
    } catch (error) {
      if (!ref.mounted || generation != _generation) return error;
      state = state.copyWith(isUpdating: false);
      return error;
    }
  }
}

final settingsProvider = NotifierProvider<SettingsNotifier, SettingsState>(
  SettingsNotifier.new,
);

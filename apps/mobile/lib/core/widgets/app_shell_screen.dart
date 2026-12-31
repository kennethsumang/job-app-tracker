import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/config/api_server_config_provider.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/widgets/language_dropdown.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/calendar/application/calendar_notifier.dart';
import 'package:mobile/features/dashboard/application/dashboard_notifier.dart';
import 'package:mobile/features/settings/application/settings_notifier.dart';
import 'package:mobile/features/settings/presentation/widgets/currency_picker_dialog.dart';
import 'package:mobile/features/settings/presentation/widgets/salary_period_picker_dialog.dart';
import 'package:mobile/features/settings/presentation/widgets/settings_danger_zone_section.dart';

/// Authenticated 4-tab application shell mirroring mobile
/// `apps/web/src/app/layouts/app/AppLayout.tsx`.
class AppShellScreen extends ConsumerWidget {
  const AppShellScreen({super.key, required this.navigationShell});

  final StatefulNavigationShell navigationShell;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;

    return Scaffold(
      appBar: AppBar(
        title: Text(
          l10n.appShortName,
          style: const TextStyle(fontWeight: FontWeight.w700),
        ),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1),
          child: Divider(
            height: 1,
            color: Theme.of(context).colorScheme.outlineVariant,
          ),
        ),
      ),
      body: navigationShell,
      bottomNavigationBar: NavigationBar(
        selectedIndex: navigationShell.currentIndex,
        onDestinationSelected: (index) {
          if (index == 0) {
            unawaited(ref.read(dashboardProvider.notifier).revalidateIfStale());
          } else if (index == 2) {
            unawaited(ref.read(calendarProvider.notifier).revalidateIfStale());
          }
          navigationShell.goBranch(
            index,
            initialLocation: index == navigationShell.currentIndex,
          );
        },
        destinations: [
          NavigationDestination(
            icon: const Icon(Icons.home_outlined),
            selectedIcon: const Icon(Icons.home_rounded),
            label: l10n.navDashboard,
          ),
          NavigationDestination(
            icon: const Icon(Icons.work_outline_rounded),
            selectedIcon: const Icon(Icons.work_rounded),
            label: l10n.navApplications,
          ),
          NavigationDestination(
            icon: const Icon(Icons.calendar_today_outlined),
            selectedIcon: const Icon(Icons.calendar_today_rounded),
            label: l10n.navCalendar,
          ),
          NavigationDestination(
            icon: const Icon(Icons.settings_outlined),
            selectedIcon: const Icon(Icons.settings_rounded),
            label: l10n.navSettings,
          ),
        ],
      ),
    );
  }
}

/// Settings placeholder tab providing language switching and a working
/// Sign Out flow so end-to-end session persistence can be verified right away.
class SettingsPlaceholderTab extends ConsumerStatefulWidget {
  const SettingsPlaceholderTab({super.key});

  @override
  ConsumerState<SettingsPlaceholderTab> createState() =>
      _SettingsPlaceholderTabState();
}

class _SettingsPlaceholderTabState
    extends ConsumerState<SettingsPlaceholderTab> {
  bool _signingOut = false;

  void _showSnackBar(String message, {bool isError = false}) {
    if (!mounted) return;
    final colorScheme = Theme.of(context).colorScheme;
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(
        SnackBar(
          content: Text(
            message,
            style: isError ? TextStyle(color: colorScheme.onError) : null,
          ),
          backgroundColor: isError ? colorScheme.error : null,
        ),
      );
  }

  Future<void> _handleCurrencyTap(SettingsState settingsState) async {
    if (settingsState.isLoading || settingsState.isUpdating) return;
    if (settingsState.settings == null && settingsState.loadError != null) {
      await ref.read(settingsProvider.notifier).loadSettings();
      return;
    }

    final currentCurrency = settingsState.settings?.defaultCurrency ?? '';
    final selected = await CurrencyPickerDialog.show(
      context,
      selectedCurrency: currentCurrency,
    );
    if (!mounted || selected == null || selected == currentCurrency) return;

    final l10n = context.l10n;
    final error = await ref
        .read(settingsProvider.notifier)
        .updateDefaultCurrency(selected);
    if (!mounted) return;
    if (error == null) {
      _showSnackBar(l10n.settingsCurrencyUpdated);
    } else {
      _showSnackBar(l10n.settingsCurrencyUpdateFailed, isError: true);
    }
  }

  Future<void> _handleSalaryPeriodTap(SettingsState settingsState) async {
    if (settingsState.isLoading || settingsState.isUpdating) return;
    if (settingsState.settings == null && settingsState.loadError != null) {
      await ref.read(settingsProvider.notifier).loadSettings();
      return;
    }

    final currentPeriod = settingsState.settings?.defaultSalaryPeriod;
    final selected = await SalaryPeriodPickerDialog.show(
      context,
      selectedPeriod: currentPeriod,
    );
    if (!mounted || selected == null || selected == currentPeriod) return;

    final l10n = context.l10n;
    final error = await ref
        .read(settingsProvider.notifier)
        .updateDefaultSalaryPeriod(selected);
    if (!mounted) return;
    if (error == null) {
      _showSnackBar(l10n.settingsSalaryPeriodUpdated);
    } else {
      _showSnackBar(l10n.settingsSalaryPeriodUpdateFailed, isError: true);
    }
  }

  Future<void> _handleSignOut() async {
    if (_signingOut) return;
    setState(() => _signingOut = true);
    try {
      await ref.read(authNotifierProvider.notifier).signOut();
    } finally {
      if (mounted) {
        setState(() => _signingOut = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final authState = ref.watch(authNotifierProvider);
    final user = authState is AuthAuthenticated ? authState.user : null;
    final apiBaseUrl = ref.watch(effectiveApiBaseUrlProvider);
    final settingsState = ref.watch(settingsProvider);
    final hasLoadErrorWithoutData =
        settingsState.settings == null && settingsState.loadError != null;
    final isBusy = settingsState.isLoading || settingsState.isUpdating;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        if (user != null)
          Card(
            child: ListTile(
              leading: CircleAvatar(
                backgroundColor: colorScheme.primaryContainer,
                child: Text(
                  user.name.isNotEmpty ? user.name[0].toUpperCase() : '?',
                  style: TextStyle(color: colorScheme.onPrimaryContainer),
                ),
              ),
              title: Text(user.name),
              subtitle: Text(user.email),
            ),
          ),
        const SizedBox(height: 16),
        const Card(
          child: Padding(
            padding: EdgeInsets.all(16),
            child: LanguageDropdown(),
          ),
        ),
        const SizedBox(height: 16),
        Card(
          clipBehavior: Clip.antiAlias,
          child: Column(
            children: [
              ListTile(
                enabled: !isBusy,
                leading: const ExcludeSemantics(
                  child: Icon(Icons.attach_money_rounded),
                ),
                title: Text(l10n.settingsCurrency),
                subtitle: Text(
                  hasLoadErrorWithoutData
                      ? l10n.settingsCurrencyLoadFailed
                      : settingsState.settings?.defaultCurrency ?? '—',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: hasLoadErrorWithoutData
                        ? colorScheme.error
                        : colorScheme.onSurfaceVariant,
                  ),
                ),
                trailing: isBusy
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : ExcludeSemantics(
                        child: Icon(
                          hasLoadErrorWithoutData
                              ? Icons.refresh_rounded
                              : Icons.chevron_right_rounded,
                        ),
                      ),
                onTap: isBusy ? null : () => _handleCurrencyTap(settingsState),
              ),
              Divider(
                height: 1,
                indent: 16,
                endIndent: 16,
                color: colorScheme.outlineVariant,
              ),
              ListTile(
                enabled: !isBusy,
                leading: const ExcludeSemantics(
                  child: Icon(Icons.schedule_outlined),
                ),
                title: Text(l10n.settingsSalaryPeriod),
                subtitle: Text(
                  hasLoadErrorWithoutData
                      ? l10n.settingsSalaryPeriodLoadFailed
                      : settingsState.settings?.defaultSalaryPeriod
                                .localizedLabel(l10n) ??
                            '—',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: hasLoadErrorWithoutData
                        ? colorScheme.error
                        : colorScheme.onSurfaceVariant,
                  ),
                ),
                trailing: isBusy
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : ExcludeSemantics(
                        child: Icon(
                          hasLoadErrorWithoutData
                              ? Icons.refresh_rounded
                              : Icons.chevron_right_rounded,
                        ),
                      ),
                onTap: isBusy
                    ? null
                    : () => _handleSalaryPeriodTap(settingsState),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Card(
          child: ListTile(
            leading: const Icon(Icons.dns_outlined),
            title: Text(l10n.settingsApiServerUrl),
            subtitle: SelectableText(
              apiBaseUrl,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: colorScheme.onSurfaceVariant,
              ),
            ),
          ),
        ),
        const SizedBox(height: 24),
        OutlinedButton.icon(
          onPressed: _signingOut ? null : _handleSignOut,
          icon: _signingOut
              ? SizedBox(
                  width: 18,
                  height: 18,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    color: colorScheme.error,
                  ),
                )
              : Icon(Icons.logout_rounded, color: colorScheme.error),
          label: Text(
            _signingOut ? l10n.sessionSigningOut : l10n.sessionSignOut,
            style: TextStyle(color: colorScheme.error),
          ),
          style: OutlinedButton.styleFrom(
            side: BorderSide(color: colorScheme.error.withValues(alpha: 0.5)),
          ),
        ),
        const SizedBox(height: 24),
        SettingsDangerZoneSection(onSnackbar: _showSnackBar),
      ],
    );
  }
}

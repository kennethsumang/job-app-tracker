import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/connectivity/offline_banner.dart';
import 'package:mobile/core/l10n/app_localizations.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/core/theme/app_theme.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/calendar/application/calendar_notifier.dart';
import 'package:mobile/features/dashboard/application/dashboard_notifier.dart';

/// Root application widget wiring `GoRouter`, Material 3 themes, localization,
/// lifecycle timezone/SWR revalidation, and the global online-first
/// `OfflineBanner`.
class JobAppTrackerApp extends ConsumerStatefulWidget {
  const JobAppTrackerApp({super.key});

  @override
  ConsumerState<JobAppTrackerApp> createState() => _JobAppTrackerAppState();
}

class _JobAppTrackerAppState extends ConsumerState<JobAppTrackerApp> {
  late final AppLifecycleListener _lifecycleListener;

  @override
  void initState() {
    super.initState();
    _lifecycleListener = AppLifecycleListener(onResume: _handleResume);
  }

  @override
  void dispose() {
    _lifecycleListener.dispose();
    super.dispose();
  }

  void _handleResume() {
    if (!mounted) return;
    unawaited(ref.read(deviceTimezoneNotifierProvider.notifier).refresh());
    if (ref.read(authNotifierProvider) is AuthAuthenticated) {
      unawaited(ref.read(dashboardProvider.notifier).revalidateIfStale());
      unawaited(ref.read(calendarProvider.notifier).revalidateIfStale());
    }
  }

  @override
  Widget build(BuildContext context) {
    final router = ref.watch(appRouterProvider);
    final locale = ref.watch(localeProvider);

    return MaterialApp.router(
      title: 'Job App Tracker',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light,
      darkTheme: AppTheme.dark,
      themeMode: ThemeMode.system,
      locale: locale,
      supportedLocales: AppLocalizations.supportedLocales,
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      routerConfig: router,
      builder: (context, child) {
        return Column(
          children: [
            const OfflineBanner(),
            Expanded(child: child ?? const SizedBox.shrink()),
          ],
        );
      },
    );
  }
}

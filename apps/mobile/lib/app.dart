import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/connectivity/offline_banner.dart';
import 'package:mobile/core/l10n/app_localizations.dart';
import 'package:mobile/core/router/app_router.dart';
import 'package:mobile/core/storage/preferences_provider.dart';
import 'package:mobile/core/theme/app_theme.dart';

/// Root application widget wiring `GoRouter`, Material 3 themes, localization,
/// and the global online-first `OfflineBanner`.
class JobAppTrackerApp extends ConsumerWidget {
  const JobAppTrackerApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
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

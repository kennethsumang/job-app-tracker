import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/widgets/app_shell_screen.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/presentation/screens/application_detail_screen.dart';
import 'package:mobile/features/applications/presentation/screens/applications_screen.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/presentation/screens/sign_in_screen.dart';

/// Named route paths shared across the app.
abstract final class AppRoutes {
  static const splash = '/splash';
  static const signIn = '/sign-in';
  static const dashboard = '/app';
  static const applications = '/app/applications';
  static String applicationDetail(String id) =>
      '/app/applications/${Uri.encodeComponent(id)}';
  static const calendar = '/app/calendar';
  static const settings = '/app/settings';
}

/// Bridges Riverpod [authNotifierProvider] updates to `GoRouter.refreshListenable`
/// without rebuilding the `GoRouter` instance on every auth state change.
class _RouterRefreshNotifier extends ChangeNotifier {
  _RouterRefreshNotifier(Ref ref) {
    ref.listen<AuthState>(authNotifierProvider, (_, _) {
      notifyListeners();
    });
  }
}

final appRouterProvider = Provider<GoRouter>((ref) {
  final refreshNotifier = _RouterRefreshNotifier(ref);
  ref.onDispose(refreshNotifier.dispose);

  final router = GoRouter(
    initialLocation: AppRoutes.splash,
    refreshListenable: refreshNotifier,
    redirect: (context, state) {
      final authState = ref.read(authNotifierProvider);
      final location = state.matchedLocation;

      if (authState is AuthInitializing) {
        return location == AppRoutes.splash ? null : AppRoutes.splash;
      }

      if (authState is AuthUnauthenticated) {
        return location == AppRoutes.signIn ? null : AppRoutes.signIn;
      }

      // AuthAuthenticated: prevent returning to splash or sign-in screens.
      if (location == AppRoutes.splash || location == AppRoutes.signIn) {
        return AppRoutes.dashboard;
      }
      return null;
    },
    routes: [
      GoRoute(
        path: AppRoutes.splash,
        builder: (context, state) => const _SplashScreen(),
      ),
      GoRoute(
        path: AppRoutes.signIn,
        builder: (context, state) => const SignInScreen(),
      ),
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) =>
            AppShellScreen(navigationShell: navigationShell),
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.dashboard,
                builder: (context, state) => FeaturePlaceholderTab(
                  icon: Icons.home_outlined,
                  title: context.l10n.navDashboard,
                ),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.applications,
                builder: (context, state) => ApplicationsScreen(
                  statusesQueryParam: state.uri.queryParameters['statuses'],
                ),
                routes: [
                  GoRoute(
                    path: ':id',
                    builder: (context, state) {
                      final extra = state.extra;
                      return ApplicationDetailScreen(
                        applicationId: state.pathParameters['id'] ?? '',
                        initialApplication: extra is JobApplication
                            ? extra
                            : null,
                      );
                    },
                  ),
                ],
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.calendar,
                builder: (context, state) => FeaturePlaceholderTab(
                  icon: Icons.calendar_today_outlined,
                  title: context.l10n.navCalendar,
                ),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: AppRoutes.settings,
                builder: (context, state) => const SettingsPlaceholderTab(),
              ),
            ],
          ),
        ],
      ),
    ],
  );

  ref.onDispose(router.dispose);
  return router;
});

class _SplashScreen extends StatelessWidget {
  const _SplashScreen();

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    return Scaffold(
      backgroundColor: colorScheme.surface,
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              Icons.work_outline_rounded,
              size: 64,
              color: colorScheme.primary,
            ),
            const SizedBox(height: 24),
            const CircularProgressIndicator(),
          ],
        ),
      ),
    );
  }
}

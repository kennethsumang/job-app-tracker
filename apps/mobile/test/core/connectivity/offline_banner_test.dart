import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/connectivity/connectivity_provider.dart';
import 'package:mobile/core/connectivity/offline_banner.dart';
import 'package:mobile/core/l10n/app_localizations.dart';

void main() {
  testWidgets(
    'shows offline banner on disconnect and flashes Back online on restore',
    (tester) async {
      final controller = StreamController<List<ConnectivityResult>>.broadcast();
      var hasInternet = true;

      addTearDown(controller.close);

      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            connectivityChangesProvider.overrideWithValue(controller.stream),
            internetReachabilityCheckProvider.overrideWithValue(
              () async => hasInternet,
            ),
          ],
          child: const MaterialApp(
            localizationsDelegates: AppLocalizations.localizationsDelegates,
            supportedLocales: AppLocalizations.supportedLocales,
            home: Scaffold(body: OfflineBanner()),
          ),
        ),
      );
      await tester.pumpAndSettle();

      expect(
        find.text("You're offline. Check your internet connection."),
        findsNothing,
      );

      // Drop connection
      hasInternet = false;
      controller.add([ConnectivityResult.none]);
      await tester.pumpAndSettle();

      expect(
        find.text("You're offline. Check your internet connection."),
        findsOneWidget,
      );
      expect(find.text('Retry'), findsOneWidget);

      // Restore connection -> shows "Back online" pill, then auto-dismisses after 2s
      hasInternet = true;
      controller.add([ConnectivityResult.wifi]);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 250));

      expect(find.text('Back online'), findsOneWidget);

      await tester.pump(const Duration(seconds: 2));
      await tester.pumpAndSettle();

      expect(find.text('Back online'), findsNothing);
    },
  );
}

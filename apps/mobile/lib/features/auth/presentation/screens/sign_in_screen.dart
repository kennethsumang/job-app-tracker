import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/config/api_server_config_provider.dart';
import 'package:mobile/core/errors/auth_error_humanizer.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/presentation/widgets/api_server_settings_dialog.dart';
import 'package:mobile/features/auth/presentation/widgets/auth_shell.dart';
import 'package:mobile/features/auth/presentation/widgets/error_banner.dart';
import 'package:mobile/features/auth/presentation/widgets/google_icon.dart';

/// Google Sign-In screen mirroring `apps/web/src/features/auth/pages/LoginPage.tsx`.
class SignInScreen extends ConsumerWidget {
  const SignInScreen({super.key});

  Future<void> _openApiServerDialog(BuildContext context, WidgetRef ref) async {
    final changed = await ApiServerSettingsDialog.show(context);
    if (changed == true) {
      ref.read(googleSignInProvider.notifier).clearError();
      ref.read(authNotifierProvider.notifier).clearSessionExpired();
    }
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final authState = ref.watch(authNotifierProvider);
    final signInState = ref.watch(googleSignInProvider);
    final customApiServerUrl = ref.watch(customApiServerUrlProvider);

    final isSubmitting = signInState.isSubmitting;
    String? displayedError;
    if (signInState.error != null) {
      displayedError = humanizeAuthError(signInState.error!, l10n);
    } else if (authState is AuthUnauthenticated && authState.sessionExpired) {
      displayedError = l10n.authErrorSessionInvalid;
    }

    return AuthShell(
      subtitle: l10n.loginSubtitle,
      topAction: IconButton.outlined(
        onPressed: isSubmitting
            ? null
            : () => unawaited(_openApiServerDialog(context, ref)),
        tooltip: l10n.apiServerOpenTooltip,
        style: IconButton.styleFrom(
          backgroundColor: colorScheme.surface,
          side: BorderSide(color: colorScheme.outlineVariant),
          minimumSize: const Size(48, 48),
        ),
        icon: Badge(
          isLabelVisible: customApiServerUrl != null,
          backgroundColor: colorScheme.primary,
          child: const Icon(Icons.settings_outlined),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          if (displayedError != null) ...[
            ErrorBanner(message: displayedError),
            const SizedBox(height: 20),
          ],
          OutlinedButton(
            onPressed: isSubmitting
                ? null
                : () => ref
                      .read(googleSignInProvider.notifier)
                      .signInWithGoogle(),
            style: OutlinedButton.styleFrom(
              foregroundColor: colorScheme.onSurface,
              side: BorderSide(color: colorScheme.outlineVariant),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              mainAxisSize: MainAxisSize.min,
              children: [
                if (isSubmitting)
                  SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      color: colorScheme.onSurface,
                    ),
                  )
                else
                  const GoogleIcon(size: 20),
                const SizedBox(width: 12),
                Flexible(
                  child: Text(
                    isSubmitting
                        ? l10n.loginSubmitting
                        : l10n.loginContinueWithGoogle,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Text(
            l10n.loginGoogleHint,
            textAlign: TextAlign.center,
            style: theme.textTheme.bodySmall?.copyWith(
              color: colorScheme.onSurfaceVariant,
            ),
          ),
          if (customApiServerUrl != null) ...[
            const SizedBox(height: 12),
            Center(
              child: Semantics(
                label: l10n.apiServerActiveSemantics(customApiServerUrl),
                button: true,
                child: ActionChip(
                  avatar: const Icon(Icons.dns_outlined, size: 18),
                  label: Text(
                    l10n.apiServerActiveChip(customApiServerUrl),
                    overflow: TextOverflow.ellipsis,
                  ),
                  onPressed: isSubmitting
                      ? null
                      : () => unawaited(_openApiServerDialog(context, ref)),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/errors/auth_error_humanizer.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/presentation/widgets/auth_shell.dart';
import 'package:mobile/features/auth/presentation/widgets/error_banner.dart';
import 'package:mobile/features/auth/presentation/widgets/google_icon.dart';

/// Google Sign-In screen mirroring `apps/web/src/features/auth/pages/LoginPage.tsx`.
class SignInScreen extends ConsumerWidget {
  const SignInScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final authState = ref.watch(authNotifierProvider);
    final signInState = ref.watch(googleSignInProvider);

    final isSubmitting = signInState.isSubmitting;
    String? displayedError;
    if (signInState.error != null) {
      displayedError = humanizeAuthError(signInState.error!, l10n);
    } else if (authState is AuthUnauthenticated && authState.sessionExpired) {
      displayedError = l10n.authErrorSessionInvalid;
    }

    return AuthShell(
      subtitle: l10n.loginSubtitle,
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
        ],
      ),
    );
  }
}

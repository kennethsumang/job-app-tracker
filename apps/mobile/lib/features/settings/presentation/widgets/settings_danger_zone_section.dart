import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/auth/application/auth_notifier.dart';
import 'package:mobile/features/auth/data/auth_repository.dart';
import 'package:mobile/features/auth/presentation/widgets/error_banner.dart';
import 'package:mobile/features/settings/data/settings_repository.dart';

/// Account deletion request section with email-link verification, mirroring
/// `apps/web/src/features/app/features/settings/components/SettingsDangerZoneSection.tsx`.
class SettingsDangerZoneSection extends StatelessWidget {
  const SettingsDangerZoneSection({super.key, required this.onSnackbar});

  /// Displays a result snackbar message (optionally styled as an error).
  final void Function(String message, {bool isError}) onSnackbar;

  Future<void> _openConfirmDialog(BuildContext context) async {
    final result = await showDialog<_DeleteAllDataDialogResult>(
      context: context,
      barrierDismissible: false,
      builder: (_) => const _DeleteAllDataDialog(),
    );
    if (!context.mounted || result == null) return;

    final l10n = context.l10n;
    switch (result) {
      case _DeleteAllDataDialogResult.verificationEmailSent:
        onSnackbar(l10n.settingsDangerZoneVerificationEmailSent);
      case _DeleteAllDataDialogResult.failed:
        onSnackbar(l10n.settingsDangerZoneDeleteFailed, isError: true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.only(left: 4, bottom: 8),
          child: Text(
            l10n.settingsDangerZoneHeading.toUpperCase(),
            style: theme.textTheme.labelMedium?.copyWith(
              color: colorScheme.error,
              fontWeight: FontWeight.w600,
              letterSpacing: 0.8,
            ),
          ),
        ),
        Card(
          clipBehavior: Clip.antiAlias,
          child: ListTile(
            leading: Icon(
              Icons.delete_forever_outlined,
              color: colorScheme.error,
            ),
            title: Text(
              l10n.settingsDangerZoneDeleteAllData,
              style: TextStyle(color: colorScheme.error),
            ),
            subtitle: Text(
              l10n.settingsDangerZoneDeleteAllDataDescription,
              style: theme.textTheme.bodyMedium?.copyWith(
                color: colorScheme.onSurfaceVariant,
              ),
            ),
            onTap: () => _openConfirmDialog(context),
          ),
        ),
      ],
    );
  }
}

enum _DeleteAllDataDialogResult { verificationEmailSent, failed }

class _DeleteAllDataDialog extends ConsumerStatefulWidget {
  const _DeleteAllDataDialog();

  @override
  ConsumerState<_DeleteAllDataDialog> createState() =>
      _DeleteAllDataDialogState();
}

class _DeleteAllDataDialogState extends ConsumerState<_DeleteAllDataDialog> {
  bool _isPending = false;
  bool _needsReauth = false;
  String? _dialogError;

  Future<void> _handleDeleteAllUserData() async {
    if (_isPending) return;
    setState(() {
      _isPending = true;
      _dialogError = null;
      _needsReauth = false;
    });

    try {
      await ref.read(settingsRepositoryProvider).deleteAllUserData();
      if (!mounted) return;
      Navigator.of(
        context,
      ).pop(_DeleteAllDataDialogResult.verificationEmailSent);
    } on UnexpectedApiException catch (error) {
      if (!mounted) return;
      if (error.statusCode == 403) {
        // Better Auth requires a recently created session for this action.
        setState(() {
          _isPending = false;
          _needsReauth = true;
        });
        return;
      }
      Navigator.of(context).pop(_DeleteAllDataDialogResult.failed);
    } on RateLimitedException {
      if (!mounted) return;
      // Keep the dialog open so the user sees the throttle warning.
      setState(() {
        _isPending = false;
        _dialogError = context.l10n.settingsDangerZoneTooManyAttempts;
      });
    } catch (_) {
      if (!mounted) return;
      Navigator.of(context).pop(_DeleteAllDataDialogResult.failed);
    }
  }

  /// Re-authenticates with Google to obtain a fresh session so the user can
  /// retry the account-deletion request.
  Future<void> _handleReauthenticate() async {
    if (_isPending) return;
    setState(() {
      _isPending = true;
      _dialogError = null;
    });

    try {
      final user = await ref.read(authRepositoryProvider).signInWithGoogle();
      if (!mounted) return;
      ref.read(authNotifierProvider.notifier).setAuthenticated(user);
      setState(() {
        _isPending = false;
        _needsReauth = false;
        _dialogError = null;
      });
    } on AuthCancelledException {
      if (!mounted) return;
      setState(() => _isPending = false);
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _isPending = false;
        _dialogError = context.l10n.settingsDangerZoneReauthFailed;
      });
    }
  }

  void _handleCancel() {
    if (_isPending) return;
    Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    final primaryLabel = _isPending
        ? l10n.settingsDangerZoneSendingConfirmation
        : _needsReauth
        ? l10n.settingsDangerZoneReauthenticate
        : l10n.settingsDangerZoneSendConfirmationEmail;

    return PopScope(
      canPop: !_isPending,
      child: AlertDialog(
        title: Text(l10n.settingsDangerZoneDeleteConfirmTitle),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text.rich(
                TextSpan(
                  style: theme.textTheme.bodyMedium,
                  children: [
                    TextSpan(text: '${l10n.settingsDangerZoneDeleteConfirmBody} '),
                    TextSpan(
                      text: l10n.settingsDangerZoneDeleteConfirmWarning,
                      style: const TextStyle(fontWeight: FontWeight.w700),
                    ),
                  ],
                ),
              ),
              if (_needsReauth) ...[
                const SizedBox(height: 16),
                _WarningBanner(message: l10n.settingsDangerZoneReauthRequired),
              ],
              if (_dialogError != null) ...[
                const SizedBox(height: 16),
                ErrorBanner(message: _dialogError!),
              ],
            ],
          ),
        ),
        actions: [
          OutlinedButton(
            style: OutlinedButton.styleFrom(minimumSize: const Size(0, 44)),
            onPressed: _isPending ? null : _handleCancel,
            child: Text(l10n.settingsDangerZoneCancel),
          ),
          FilledButton(
            style: FilledButton.styleFrom(
              minimumSize: const Size(0, 44),
              backgroundColor: colorScheme.error,
              foregroundColor: colorScheme.onError,
            ),
            onPressed: _isPending
                ? null
                : (_needsReauth
                      ? _handleReauthenticate
                      : _handleDeleteAllUserData),
            child: Text(primaryLabel),
          ),
        ],
      ),
    );
  }
}

class _WarningBanner extends StatelessWidget {
  const _WarningBanner({required this.message});

  final String message;

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    return Semantics(
      liveRegion: true,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        decoration: BoxDecoration(
          color: colorScheme.tertiaryContainer,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(
              Icons.warning_amber_rounded,
              size: 20,
              color: colorScheme.onTertiaryContainer,
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                message,
                style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: colorScheme.onTertiaryContainer,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

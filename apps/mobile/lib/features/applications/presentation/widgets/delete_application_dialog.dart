import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';

/// Confirmation dialog for soft-deleting and permanently deleting a job
/// application, mirroring `DeleteConfirmationDialog.tsx`.
class DeleteApplicationDialog extends StatelessWidget {
  const DeleteApplicationDialog({
    super.key,
    required this.companyName,
    this.isPermanent = false,
  });

  final String companyName;
  final bool isPermanent;

  static Future<bool> show(
    BuildContext context, {
    required String companyName,
    bool isPermanent = false,
  }) async {
    final result = await showDialog<bool>(
      context: context,
      builder: (_) => DeleteApplicationDialog(
        companyName: companyName,
        isPermanent: isPermanent,
      ),
    );
    return result ?? false;
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final colorScheme = Theme.of(context).colorScheme;

    return AlertDialog(
      title: Text(
        isPermanent
            ? l10n.applicationPermanentDeleteTitle
            : l10n.applicationDeleteTitle,
      ),
      content: Text(
        isPermanent
            ? l10n.applicationPermanentDeleteBody(companyName)
            : l10n.applicationDeleteBody(companyName),
      ),
      actions: [
        OutlinedButton(
          style: OutlinedButton.styleFrom(minimumSize: const Size(0, 44)),
          onPressed: () => Navigator.of(context).pop(false),
          child: Text(l10n.applicationDeleteCancel),
        ),
        FilledButton(
          style: FilledButton.styleFrom(
            minimumSize: const Size(0, 44),
            backgroundColor: colorScheme.error,
            foregroundColor: colorScheme.onError,
          ),
          onPressed: () => Navigator.of(context).pop(true),
          child: Text(
            isPermanent
                ? l10n.applicationPermanentDeleteConfirm
                : l10n.applicationDeleteConfirm,
          ),
        ),
      ],
    );
  }
}

import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';

/// Single-select dialog for choosing the user's default salary period,
/// mirroring the salary period picker in the web Settings page.
class SalaryPeriodPickerDialog extends StatelessWidget {
  const SalaryPeriodPickerDialog({
    super.key,
    required this.selectedPeriod,
  });

  final SalaryPeriod? selectedPeriod;

  /// Displays the salary period picker dialog and returns the selected
  /// [SalaryPeriod], or `null` if cancelled.
  static Future<SalaryPeriod?> show(
    BuildContext context, {
    required SalaryPeriod? selectedPeriod,
  }) {
    return showDialog<SalaryPeriod>(
      context: context,
      builder: (_) => SalaryPeriodPickerDialog(selectedPeriod: selectedPeriod),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final colorScheme = Theme.of(context).colorScheme;

    return AlertDialog(
      title: Text(l10n.settingsSelectSalaryPeriod),
      contentPadding: const EdgeInsets.fromLTRB(24, 16, 24, 0),
      content: SizedBox(
        width: double.maxFinite,
        child: ListView.builder(
          shrinkWrap: true,
          itemCount: SalaryPeriod.values.length,
          itemBuilder: (context, index) {
            final period = SalaryPeriod.values[index];
            final isSelected = period == selectedPeriod;
            return Semantics(
              selected: isSelected,
              child: ListTile(
                dense: true,
                selected: isSelected,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(8),
                ),
                title: Text(period.localizedLabel(l10n)),
                trailing: isSelected
                    ? ExcludeSemantics(
                        child: Icon(
                          Icons.check_rounded,
                          size: 20,
                          color: colorScheme.primary,
                        ),
                      )
                    : null,
                onTap: () => Navigator.of(context).pop(period),
              ),
            );
          },
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: Text(l10n.settingsPickerCancel),
        ),
      ],
    );
  }
}

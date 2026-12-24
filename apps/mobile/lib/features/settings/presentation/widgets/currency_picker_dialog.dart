import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';

/// Searchable single-select dialog for choosing the user's default currency,
/// mirroring `PickerDialog.tsx` in the web Settings page.
class CurrencyPickerDialog extends StatefulWidget {
  const CurrencyPickerDialog({
    super.key,
    required this.selectedCurrency,
    this.options = kCommonCurrencies,
  });

  final String selectedCurrency;
  final List<String> options;

  /// Displays the currency picker dialog and returns the selected ISO-4217
  /// code, or `null` if cancelled.
  static Future<String?> show(
    BuildContext context, {
    required String selectedCurrency,
  }) {
    final merged = <String>{
      ...kCommonCurrencies,
      if (selectedCurrency.isNotEmpty) selectedCurrency,
    }.toList()..sort();

    return showDialog<String>(
      context: context,
      builder: (_) => CurrencyPickerDialog(
        selectedCurrency: selectedCurrency,
        options: merged,
      ),
    );
  }

  @override
  State<CurrencyPickerDialog> createState() => _CurrencyPickerDialogState();
}

class _CurrencyPickerDialogState extends State<CurrencyPickerDialog> {
  final _searchController = TextEditingController();
  String _query = '';

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    final normalizedQuery = _query.trim().toLowerCase();
    final filtered = normalizedQuery.isEmpty
        ? widget.options
        : widget.options
              .where((code) => code.toLowerCase().contains(normalizedQuery))
              .toList(growable: false);

    return AlertDialog(
      title: Text(l10n.settingsSelectCurrency),
      contentPadding: const EdgeInsets.fromLTRB(24, 16, 24, 0),
      content: SizedBox(
        width: double.maxFinite,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Semantics(
              label: l10n.settingsPickerSearchAriaLabel,
              child: TextField(
                controller: _searchController,
                onChanged: (value) => setState(() => _query = value),
                textInputAction: TextInputAction.search,
                decoration: InputDecoration(
                  isDense: true,
                  hintText: l10n.settingsPickerSearchPlaceholder,
                  prefixIcon: const Icon(Icons.search_rounded, size: 20),
                  suffixIcon: _query.isNotEmpty
                      ? IconButton(
                          icon: const Icon(Icons.close_rounded, size: 18),
                          onPressed: () {
                            _searchController.clear();
                            setState(() => _query = '');
                          },
                        )
                      : null,
                ),
              ),
            ),
            const SizedBox(height: 8),
            ConstrainedBox(
              constraints: const BoxConstraints(maxHeight: 320),
              child: filtered.isEmpty
                  ? Padding(
                      padding: const EdgeInsets.symmetric(
                        vertical: 20,
                        horizontal: 8,
                      ),
                      child: Text(
                        l10n.settingsPickerNoResults,
                        style: theme.textTheme.bodyMedium?.copyWith(
                          color: colorScheme.onSurfaceVariant,
                        ),
                      ),
                    )
                  : ListView.builder(
                      shrinkWrap: true,
                      itemCount: filtered.length,
                      itemBuilder: (context, index) {
                        final code = filtered[index];
                        final isSelected = code == widget.selectedCurrency;
                        return ListTile(
                          dense: true,
                          selected: isSelected,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                          title: Text(code),
                          trailing: isSelected
                              ? Icon(
                                  Icons.check_rounded,
                                  size: 20,
                                  color: colorScheme.primary,
                                )
                              : null,
                          onTap: () => Navigator.of(context).pop(code),
                        );
                      },
                    ),
            ),
          ],
        ),
      ),
      actions: [
        OutlinedButton(
          onPressed: () => Navigator.of(context).pop(),
          child: Text(l10n.settingsPickerCancel),
        ),
      ],
    );
  }
}

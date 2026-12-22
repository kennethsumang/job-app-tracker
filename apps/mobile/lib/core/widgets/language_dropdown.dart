import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/storage/preferences_provider.dart';

/// Shared Material 3 language dropdown used on both the Sign-In screen
/// (`compact: true`) and the Settings tab (`compact: false`).
class LanguageDropdown extends ConsumerWidget {
  const LanguageDropdown({super.key, this.compact = false});

  final bool compact;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;
    final rawCode = Localizations.localeOf(context).languageCode;
    final options = <(String, String)>[
      ('en', l10n.languageEnglish),
      ('es', l10n.languageSpanish),
      ('fil', l10n.languageFilipino),
      ('ja', l10n.languageJapanese),
      ('ko', l10n.languageKorean),
    ];
    final selectedCode = options.any((o) => o.$1 == rawCode) ? rawCode : 'en';

    void onChanged(String? nextCode) {
      if (nextCode == null || nextCode == selectedCode) return;
      ref.read(localeProvider.notifier).setLocale(Locale(nextCode));
    }

    if (compact) {
      return Semantics(
        label: l10n.languageLabel,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: colorScheme.surface,
            borderRadius: BorderRadius.circular(8),
            border: Border.all(color: colorScheme.outlineVariant),
          ),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10),
            child: DropdownButtonHideUnderline(
              child: DropdownButton<String>(
                value: selectedCode,
                isDense: false,
                borderRadius: BorderRadius.circular(8),
                icon: const Icon(Icons.keyboard_arrow_down_rounded, size: 20),
                style: theme.textTheme.labelLarge?.copyWith(
                  color: colorScheme.onSurface,
                ),
                items: [
                  for (final option in options)
                    DropdownMenuItem<String>(
                      value: option.$1,
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            Icons.language_rounded,
                            size: 16,
                            color: colorScheme.onSurfaceVariant,
                          ),
                          const SizedBox(width: 6),
                          Text(option.$2),
                        ],
                      ),
                    ),
                ],
                onChanged: onChanged,
              ),
            ),
          ),
        ),
      );
    }

    return DropdownButtonFormField<String>(
      key: ValueKey(selectedCode),
      initialValue: selectedCode,
      isExpanded: true,
      decoration: InputDecoration(
        labelText: l10n.languageLabel,
        prefixIcon: const Icon(Icons.language_rounded),
      ),
      items: [
        for (final option in options)
          DropdownMenuItem<String>(value: option.$1, child: Text(option.$2)),
      ],
      onChanged: onChanged,
    );
  }
}

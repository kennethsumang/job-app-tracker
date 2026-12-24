import 'dart:async';

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';

/// Debounce applied to search input before issuing a list query.
const Duration kSearchDebounceDuration = Duration(milliseconds: 400);

/// Top search bar with filter trigger badge and optional clear-all action.
///
/// Mirrors `apps/web/src/features/app/features/applications/components/ApplicationFilters.tsx`.
class ApplicationFiltersBar extends StatefulWidget {
  const ApplicationFiltersBar({
    super.key,
    required this.filters,
    required this.onSearchChanged,
    required this.onOpenFilters,
    required this.onClearAll,
  });

  final ApplicationFilters filters;
  final ValueChanged<String> onSearchChanged;
  final VoidCallback onOpenFilters;
  final VoidCallback onClearAll;

  @override
  State<ApplicationFiltersBar> createState() => _ApplicationFiltersBarState();
}

class _ApplicationFiltersBarState extends State<ApplicationFiltersBar> {
  late final TextEditingController _controller;
  Timer? _debounce;
  String? _lastAppliedSearch;

  @override
  void initState() {
    super.initState();
    _lastAppliedSearch = widget.filters.normalizedSearch ?? '';
    _controller = TextEditingController(text: _lastAppliedSearch);
  }

  @override
  void didUpdateWidget(covariant ApplicationFiltersBar oldWidget) {
    super.didUpdateWidget(oldWidget);
    final incoming = widget.filters.normalizedSearch ?? '';
    // Follow external filter updates (e.g., Clear all or Dashboard link).
    if (incoming != _lastAppliedSearch) {
      _lastAppliedSearch = incoming;
      if (_controller.text != incoming) {
        _controller.value = TextEditingValue(
          text: incoming,
          selection: TextSelection.collapsed(offset: incoming.length),
        );
      }
    }
  }

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  void _handleTextChanged(String value) {
    setState(() {}); // Update clear-search button visibility immediately.
    _debounce?.cancel();
    _debounce = Timer(kSearchDebounceDuration, () {
      final trimmed = value.trim();
      _lastAppliedSearch = trimmed;
      widget.onSearchChanged(trimmed);
    });
  }

  void _handleClearSearch() {
    _debounce?.cancel();
    _controller.clear();
    _lastAppliedSearch = '';
    setState(() {});
    widget.onSearchChanged('');
  }

  void _handleClearAll() {
    _debounce?.cancel();
    _controller.clear();
    _lastAppliedSearch = '';
    setState(() {});
    widget.onClearAll();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final colorScheme = Theme.of(context).colorScheme;
    final activeFilterCount = widget.filters.activeDrawerFilterCount;
    final hasAnyFilter = widget.filters.hasAnyFilter;

    return DecoratedBox(
      decoration: BoxDecoration(
        color: colorScheme.surface,
        border: Border(bottom: BorderSide(color: colorScheme.outlineVariant)),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        child: Row(
          children: [
            Expanded(
              child: Semantics(
                label: l10n.applicationsSearchAriaLabel,
                child: TextField(
                  controller: _controller,
                  onChanged: _handleTextChanged,
                  textInputAction: TextInputAction.search,
                  inputFormatters: [
                    LengthLimitingTextInputFormatter(kMaxSearchLength),
                  ],
                  decoration: InputDecoration(
                    hintText: l10n.applicationsSearchPlaceholder,
                    isDense: true,
                    contentPadding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 12,
                    ),
                    prefixIcon: const Icon(Icons.search_rounded, size: 20),
                    suffixIcon: _controller.text.isNotEmpty
                        ? IconButton(
                            tooltip: l10n.applicationsSearchClear,
                            onPressed: _handleClearSearch,
                            icon: const Icon(Icons.clear_rounded, size: 18),
                          )
                        : null,
                  ),
                ),
              ),
            ),
            const SizedBox(width: 8),
            DecoratedBox(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: colorScheme.outlineVariant),
              ),
              child: IconButton(
                tooltip: activeFilterCount > 0
                    ? l10n.applicationsFiltersOpenWithCount(activeFilterCount)
                    : l10n.applicationsFiltersOpen,
                onPressed: widget.onOpenFilters,
                icon: Badge.count(
                  count: activeFilterCount,
                  isLabelVisible: activeFilterCount > 0,
                  backgroundColor: colorScheme.primary,
                  textColor: colorScheme.onPrimary,
                  child: const Icon(Icons.filter_list_rounded),
                ),
              ),
            ),
            if (hasAnyFilter) ...[
              const SizedBox(width: 4),
              IconButton(
                tooltip: l10n.applicationsFiltersClearAll,
                onPressed: _handleClearAll,
                icon: const Icon(Icons.clear_rounded),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

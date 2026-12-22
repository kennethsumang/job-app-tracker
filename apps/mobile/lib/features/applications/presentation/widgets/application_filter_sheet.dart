import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';

/// Result returned when the user taps "Apply filters" in [ApplicationFilterSheet].
class ApplicationFilterDraft {
  const ApplicationFilterDraft({
    required this.statuses,
    required this.showDeleted,
  });

  final List<ApplicationStatus> statuses;
  final bool showDeleted;
}

/// Modal bottom sheet allowing multi-select status filtering and toggling
/// soft-deleted applications.
class ApplicationFilterSheet extends StatefulWidget {
  const ApplicationFilterSheet({super.key, required this.initialFilters});

  final ApplicationFilters initialFilters;

  static Future<ApplicationFilterDraft?> show(
    BuildContext context, {
    required ApplicationFilters initialFilters,
  }) {
    return showModalBottomSheet<ApplicationFilterDraft>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      builder: (_) => ApplicationFilterSheet(initialFilters: initialFilters),
    );
  }

  @override
  State<ApplicationFilterSheet> createState() => _ApplicationFilterSheetState();
}

class _ApplicationFilterSheetState extends State<ApplicationFilterSheet> {
  late Set<ApplicationStatus> _selectedStatuses;
  late bool _showDeleted;

  @override
  void initState() {
    super.initState();
    _selectedStatuses = Set<ApplicationStatus>.from(
      widget.initialFilters.statuses,
    );
    _showDeleted = widget.initialFilters.showDeleted;
  }

  void _toggleStatus(ApplicationStatus status) {
    setState(() {
      if (_selectedStatuses.contains(status)) {
        _selectedStatuses.remove(status);
      } else {
        _selectedStatuses.add(status);
      }
    });
  }

  void _resetDraft() {
    setState(() {
      _selectedStatuses.clear();
      _showDeleted = false;
    });
  }

  void _apply() {
    final ordered = ApplicationStatus.values
        .where(_selectedStatuses.contains)
        .toList(growable: false);
    Navigator.of(
      context,
    ).pop(ApplicationFilterDraft(statuses: ordered, showDeleted: _showDeleted));
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);

    return ConstrainedBox(
      constraints: BoxConstraints(
        maxHeight: MediaQuery.sizeOf(context).height * 0.85,
      ),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    l10n.applicationsFiltersTitle,
                    style: theme.textTheme.titleLarge?.copyWith(
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
                TextButton(
                  onPressed: _resetDraft,
                  child: Text(l10n.applicationsFiltersClearAll),
                ),
              ],
            ),
            const Divider(),
            Flexible(
              child: SingleChildScrollView(
                padding: const EdgeInsets.symmetric(vertical: 12),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      l10n.applicationsFiltersStatus,
                      style: theme.textTheme.titleSmall?.copyWith(
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final status in ApplicationStatus.values)
                          FilterChip(
                            label: Text(status.localizedLabel(l10n)),
                            selected: _selectedStatuses.contains(status),
                            onSelected: (_) => _toggleStatus(status),
                          ),
                      ],
                    ),
                    const SizedBox(height: 20),
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: Text(l10n.applicationsFiltersIncludeDeleted),
                      value: _showDeleted,
                      onChanged: (value) =>
                          setState(() => _showDeleted = value),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            FilledButton(
              onPressed: _apply,
              child: Text(l10n.applicationsFiltersApply),
            ),
          ],
        ),
      ),
    );
  }
}

import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/features/applications/application/application_error_humanizer.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';

/// Dialog for updating an application's status and the date the change
/// occurred, mirroring `StatusChangeDialog.tsx` in the React web application.
class StatusChangeDialog extends StatefulWidget {
  const StatusChangeDialog({
    super.key,
    required this.currentStatus,
    required this.deviceTimezone,
    required this.onSubmit,
    this.nowProvider,
  });

  final ApplicationStatus currentStatus;
  final String deviceTimezone;
  final Future<void> Function(UpdateApplicationStatusRequest payload) onSubmit;
  final DateTime Function()? nowProvider;

  static Future<bool?> show(
    BuildContext context, {
    required ApplicationStatus currentStatus,
    required String deviceTimezone,
    required Future<void> Function(UpdateApplicationStatusRequest payload)
    onSubmit,
    DateTime Function()? nowProvider,
  }) {
    return showDialog<bool>(
      context: context,
      barrierDismissible: false,
      builder: (_) => StatusChangeDialog(
        currentStatus: currentStatus,
        deviceTimezone: deviceTimezone,
        onSubmit: onSubmit,
        nowProvider: nowProvider,
      ),
    );
  }

  @override
  State<StatusChangeDialog> createState() => _StatusChangeDialogState();
}

class _StatusChangeDialogState extends State<StatusChangeDialog> {
  late ApplicationStatus _status;
  late DateTime _selectedDate;
  String? _submitError;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    _status = widget.currentStatus;
    _selectedDate = DateFormatter.todayInTimezone(
      widget.deviceTimezone,
      nowUtc: widget.nowProvider?.call(),
    );
  }

  Future<void> _pickDate() async {
    if (_isSubmitting) return;
    final today = DateFormatter.todayInTimezone(
      widget.deviceTimezone,
      nowUtc: widget.nowProvider?.call(),
    );
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate.isAfter(today) ? today : _selectedDate,
      firstDate: DateTime(2000),
      lastDate: today,
    );
    if (picked != null && mounted) {
      setState(() {
        _selectedDate = DateTime(picked.year, picked.month, picked.day);
      });
    }
  }

  Future<void> _handleSubmit() async {
    if (_isSubmitting) return;
    setState(() {
      _submitError = null;
      _isSubmitting = true;
    });

    final changedAtIso = DateFormatter.statusDateToUtcIso(
      year: _selectedDate.year,
      month: _selectedDate.month,
      day: _selectedDate.day,
      ianaTimezone: widget.deviceTimezone,
      nowUtc: widget.nowProvider?.call(),
    );

    try {
      await widget.onSubmit(
        UpdateApplicationStatusRequest(
          status: _status,
          changedAt: changedAtIso,
        ),
      );
      if (mounted) {
        Navigator.of(context).pop(true);
      }
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _isSubmitting = false;
        _submitError = humanizeApplicationError(error, context.l10n);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final locale = Localizations.localeOf(context).languageCode;
    final formattedDate = DateFormatter.formatMediumDate(
      _selectedDate,
      locale: locale,
    );

    return PopScope(
      canPop: !_isSubmitting,
      child: AlertDialog(
        title: Text(l10n.statusDialogTitle),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (_submitError != null) ...[
                DecoratedBox(
                  decoration: BoxDecoration(
                    color: theme.colorScheme.errorContainer,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 10,
                    ),
                    child: Text(
                      _submitError!,
                      style: TextStyle(
                        color: theme.colorScheme.onErrorContainer,
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
              ],
              DropdownButtonFormField<ApplicationStatus>(
                initialValue: _status,
                isExpanded: true,
                decoration: InputDecoration(
                  labelText: l10n.statusDialogNewStatus,
                ),
                items: [
                  for (final candidate in ApplicationStatus.values)
                    DropdownMenuItem<ApplicationStatus>(
                      value: candidate,
                      child: Text(candidate.localizedLabel(l10n)),
                    ),
                ],
                onChanged: _isSubmitting
                    ? null
                    : (value) {
                        if (value != null) {
                          setState(() => _status = value);
                        }
                      },
              ),
              const SizedBox(height: 16),
              InkWell(
                onTap: _isSubmitting ? null : _pickDate,
                borderRadius: BorderRadius.circular(8),
                child: InputDecorator(
                  decoration: InputDecoration(
                    labelText: '${l10n.statusDialogChangedOn} *',
                    suffixIcon: const Icon(Icons.calendar_today_outlined),
                  ),
                  child: Text(formattedDate, style: theme.textTheme.bodyLarge),
                ),
              ),
            ],
          ),
        ),
        actions: [
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: _isSubmitting
                      ? null
                      : () => Navigator.of(context).pop(false),
                  child: Text(l10n.statusDialogCancel),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: FilledButton(
                  onPressed: _isSubmitting ? null : _handleSubmit,
                  child: _isSubmitting
                      ? const SizedBox(
                          width: 20,
                          height: 20,
                          child: CircularProgressIndicator(
                            strokeWidth: 2,
                            color: Colors.white,
                          ),
                        )
                      : Text(l10n.statusDialogSave),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

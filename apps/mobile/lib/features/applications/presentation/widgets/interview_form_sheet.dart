import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/core/utils/date_formatter.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/applications/application/application_error_humanizer.dart';
import 'package:mobile/features/interviews/application/interviews_providers.dart';

/// Modal bottom sheet for creating or editing a job interview, mirroring
/// `InterviewFormDialog.tsx` in the React web application.
///
/// The scheduled date and time are captured as wall-clock values in the
/// selected IANA timezone and converted to UTC ISO-8601 on submit.
class InterviewFormSheet extends StatefulWidget {
  const InterviewFormSheet({
    super.key,
    required this.deviceTimezone,
    required this.onSubmit,
    this.existingInterview,
  });

  final String deviceTimezone;
  final JobApplicationInterview? existingInterview;
  final Future<void> Function(CreateInterviewRequest payload) onSubmit;

  static Future<bool?> show(
    BuildContext context, {
    required String deviceTimezone,
    required Future<void> Function(CreateInterviewRequest payload) onSubmit,
    JobApplicationInterview? existingInterview,
  }) {
    return showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      builder: (_) => InterviewFormSheet(
        deviceTimezone: deviceTimezone,
        existingInterview: existingInterview,
        onSubmit: onSubmit,
      ),
    );
  }

  @override
  State<InterviewFormSheet> createState() => _InterviewFormSheetState();
}

class _InterviewFormSheetState extends State<InterviewFormSheet> {
  late InterviewType _type;
  late String _timezone;
  late List<String> _timezoneOptions;
  DateTime? _selectedDate;
  TimeOfDay? _selectedTime;

  late final TextEditingController _locationController;
  late final TextEditingController _notesController;

  String? _scheduleError;
  String? _submitError;
  bool _isSubmitting = false;

  bool get _isEdit => widget.existingInterview != null;

  @override
  void initState() {
    super.initState();
    final existing = widget.existingInterview;
    final initialTimezone =
        TimezoneUtils.normalizeIanaTimezone(existing?.timezone) ??
        TimezoneUtils.normalizeIanaTimezone(widget.deviceTimezone) ??
        'UTC';

    _type = existing?.type ?? InterviewType.screening;
    _timezone = initialTimezone;
    _timezoneOptions = [
      ...kCommonTimezones,
      if (!kCommonTimezones.contains(initialTimezone)) initialTimezone,
    ];

    if (existing?.scheduledAt != null) {
      final zoned = DateFormatter.toZonedDateTime(
        existing!.scheduledAt!,
        initialTimezone,
      );
      _selectedDate = DateTime(zoned.year, zoned.month, zoned.day);
      _selectedTime = TimeOfDay(hour: zoned.hour, minute: zoned.minute);
    }

    _locationController = TextEditingController(text: existing?.location ?? '');
    _notesController = TextEditingController(text: existing?.notes ?? '');
  }

  @override
  void dispose() {
    _locationController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    if (_isSubmitting) return;
    final today = DateFormatter.todayInTimezone(_timezone);
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate ?? today,
      firstDate: DateTime(2000),
      lastDate: DateTime(today.year + 5, 12, 31),
    );
    if (picked != null && mounted) {
      setState(() {
        _selectedDate = DateTime(picked.year, picked.month, picked.day);
        _scheduleError = null;
      });
    }
  }

  Future<void> _pickTime() async {
    if (_isSubmitting) return;
    final picked = await showTimePicker(
      context: context,
      initialTime: _selectedTime ?? const TimeOfDay(hour: 10, minute: 0),
    );
    if (picked != null && mounted) {
      setState(() {
        _selectedTime = picked;
        _scheduleError = null;
      });
    }
  }

  Future<void> _handleSubmit() async {
    if (_isSubmitting) return;
    if (_selectedDate == null || _selectedTime == null) {
      setState(() {
        _scheduleError = context.l10n.interviewFormScheduledAtRequired;
        _submitError = null;
      });
      return;
    }

    setState(() {
      _scheduleError = null;
      _submitError = null;
      _isSubmitting = true;
    });

    final utcScheduledAt = DateFormatter.wallClockToUtc(
      year: _selectedDate!.year,
      month: _selectedDate!.month,
      day: _selectedDate!.day,
      hour: _selectedTime!.hour,
      minute: _selectedTime!.minute,
      ianaTimezone: _timezone,
    );

    final location = _locationController.text.trim();
    final notes = _notesController.text.trim();

    final payload = CreateInterviewRequest(
      type: _type,
      scheduledAt: utcScheduledAt.toIso8601String(),
      timezone: _timezone,
      location: location.isEmpty ? null : location,
      notes: notes.isEmpty ? null : notes,
    );

    try {
      await widget.onSubmit(payload);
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
    final bottomInset = MediaQuery.viewInsetsOf(context).bottom;
    final isLargeText = MediaQuery.textScalerOf(context).scale(1) >= 1.35;

    final dateText = _selectedDate != null
        ? DateFormatter.formatMediumDate(_selectedDate!, locale: locale)
        : l10n.interviewFormSelectDate;
    final timeText = _selectedTime != null
        ? _selectedTime!.format(context)
        : l10n.interviewFormSelectTime;

    Widget dateField() {
      return InkWell(
        onTap: _isSubmitting ? null : _pickDate,
        borderRadius: BorderRadius.circular(8),
        child: InputDecorator(
          decoration: InputDecoration(
            labelText: '${l10n.interviewFormScheduledDate} *',
            suffixIcon: const Icon(Icons.calendar_today_outlined, size: 18),
            errorText: _scheduleError != null && _selectedDate == null
                ? ''
                : null,
            errorStyle: const TextStyle(height: 0, fontSize: 0),
          ),
          child: Text(
            dateText,
            style: theme.textTheme.bodyMedium?.copyWith(
              color: _selectedDate != null
                  ? theme.colorScheme.onSurface
                  : theme.colorScheme.onSurfaceVariant,
            ),
          ),
        ),
      );
    }

    Widget timeField() {
      return InkWell(
        onTap: _isSubmitting ? null : _pickTime,
        borderRadius: BorderRadius.circular(8),
        child: InputDecorator(
          decoration: InputDecoration(
            labelText: '${l10n.interviewFormScheduledTime} *',
            suffixIcon: const Icon(Icons.schedule_outlined, size: 18),
            errorText: _scheduleError != null && _selectedTime == null
                ? ''
                : null,
            errorStyle: const TextStyle(height: 0, fontSize: 0),
          ),
          child: Text(
            timeText,
            style: theme.textTheme.bodyMedium?.copyWith(
              color: _selectedTime != null
                  ? theme.colorScheme.onSurface
                  : theme.colorScheme.onSurfaceVariant,
            ),
          ),
        ),
      );
    }

    return PopScope(
      canPop: !_isSubmitting,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxHeight: MediaQuery.sizeOf(context).height * 0.9,
        ),
        child: Padding(
          padding: EdgeInsets.fromLTRB(20, 0, 20, 20 + bottomInset),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                _isEdit
                    ? l10n.interviewFormEditTitle
                    : l10n.interviewFormCreateTitle,
                style: theme.textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 16),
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
                const SizedBox(height: 12),
              ],
              Flexible(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      DropdownButtonFormField<InterviewType>(
                        initialValue: _type,
                        isExpanded: true,
                        decoration: InputDecoration(
                          labelText: '${l10n.interviewFormType} *',
                        ),
                        items: [
                          for (final candidate in InterviewType.values)
                            DropdownMenuItem<InterviewType>(
                              value: candidate,
                              child: Text(candidate.localizedLabel(l10n)),
                            ),
                        ],
                        onChanged: _isSubmitting
                            ? null
                            : (value) {
                                if (value != null) {
                                  setState(() => _type = value);
                                }
                              },
                      ),
                      const SizedBox(height: 14),
                      if (isLargeText) ...[
                        dateField(),
                        const SizedBox(height: 12),
                        timeField(),
                      ] else
                        Row(
                          children: [
                            Expanded(child: dateField()),
                            const SizedBox(width: 12),
                            Expanded(child: timeField()),
                          ],
                        ),
                      if (_scheduleError != null) ...[
                        const SizedBox(height: 6),
                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 12),
                          child: Text(
                            _scheduleError!,
                            style: theme.textTheme.bodySmall?.copyWith(
                              color: theme.colorScheme.error,
                            ),
                          ),
                        ),
                      ],
                      const SizedBox(height: 14),
                      DropdownButtonFormField<String>(
                        initialValue: _timezone,
                        isExpanded: true,
                        decoration: InputDecoration(
                          labelText: l10n.interviewFormTimezone,
                        ),
                        items: [
                          for (final zone in _timezoneOptions)
                            DropdownMenuItem<String>(
                              value: zone,
                              child: Text(
                                zone,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ),
                        ],
                        onChanged: _isSubmitting
                            ? null
                            : (value) {
                                if (value != null) {
                                  setState(() => _timezone = value);
                                }
                              },
                      ),
                      const SizedBox(height: 14),
                      TextField(
                        controller: _locationController,
                        enabled: !_isSubmitting,
                        textInputAction: TextInputAction.next,
                        decoration: InputDecoration(
                          labelText: l10n.interviewFormLocation,
                          hintText: l10n.interviewFormLocationPlaceholder,
                        ),
                      ),
                      const SizedBox(height: 14),
                      TextField(
                        controller: _notesController,
                        enabled: !_isSubmitting,
                        minLines: 3,
                        maxLines: 5,
                        decoration: InputDecoration(
                          labelText: l10n.interviewFormNotes,
                          hintText: l10n.interviewFormNotesPlaceholder,
                          alignLabelWithHint: true,
                        ),
                      ),
                      const SizedBox(height: 4),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: _isSubmitting
                          ? null
                          : () => Navigator.of(context).pop(false),
                      child: Text(l10n.interviewFormCancel),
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
                          : Text(
                              _isEdit
                                  ? l10n.interviewFormSave
                                  : l10n.interviewFormCreate,
                            ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

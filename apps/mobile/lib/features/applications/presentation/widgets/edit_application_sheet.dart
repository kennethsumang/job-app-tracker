import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/applications/application/application_error_humanizer.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/data/validators/application_form_validator.dart';

/// Two-step edit modal sheet mirroring `ApplicationFormDialog.tsx` in the
/// React web application.
class EditApplicationSheet extends StatefulWidget {
  const EditApplicationSheet({
    super.key,
    required this.existing,
    required this.defaultCurrency,
    this.defaultSalaryPeriod = kDefaultSalaryPeriod,
    required this.onSubmit,
  });

  final JobApplication existing;
  final String defaultCurrency;
  final SalaryPeriod defaultSalaryPeriod;
  final Future<void> Function(UpdateApplicationRequest payload) onSubmit;

  static Future<bool?> show(
    BuildContext context, {
    required JobApplication existing,
    required String defaultCurrency,
    SalaryPeriod defaultSalaryPeriod = kDefaultSalaryPeriod,
    required Future<void> Function(UpdateApplicationRequest payload) onSubmit,
  }) {
    return showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      builder: (_) => EditApplicationSheet(
        existing: existing,
        defaultCurrency: defaultCurrency,
        defaultSalaryPeriod: defaultSalaryPeriod,
        onSubmit: onSubmit,
      ),
    );
  }

  @override
  State<EditApplicationSheet> createState() => _EditApplicationSheetState();
}

class _EditApplicationSheetState extends State<EditApplicationSheet> {
  static const int _lastStep = 1;

  late final TextEditingController _companyController;
  late final TextEditingController _positionController;
  late final TextEditingController _locationController;
  late final TextEditingController _websiteController;
  late final TextEditingController _salaryMinController;
  late final TextEditingController _salaryMaxController;
  late final TextEditingController _notesController;

  late EmploymentType? _employmentType;
  late WorkplaceType? _workplaceType;
  late String _currency;
  late SalaryPeriod? _salaryPeriod;
  late List<String> _currencyOptions;

  int _step = 0;
  Map<String, String> _fieldErrors = const {};
  String? _submitError;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    final existing = widget.existing;
    _companyController = TextEditingController(text: existing.companyName);
    _positionController = TextEditingController(text: existing.positionTitle);
    _locationController = TextEditingController(
      text: existing.jobLocation ?? '',
    );
    _websiteController = TextEditingController(
      text: existing.companyWebsite ?? '',
    );
    _salaryMinController = TextEditingController(
      text: _formatEditableSalary(existing.salaryMin),
    );
    _salaryMaxController = TextEditingController(
      text: _formatEditableSalary(existing.salaryMax),
    );
    _notesController = TextEditingController(text: existing.notes ?? '');

    _employmentType = existing.employmentType;
    _workplaceType = existing.workplaceType;
    _currency = existing.salaryCurrency ?? widget.defaultCurrency;
    final hasExistingSalary =
        existing.salaryMin != null || existing.salaryMax != null;
    _salaryPeriod =
        existing.salaryPeriod ??
        (hasExistingSalary ? null : widget.defaultSalaryPeriod);

    final currencies = <String>{...kCommonCurrencies, _currency};
    _currencyOptions = currencies.toList()..sort();
  }

  @override
  void dispose() {
    _companyController.dispose();
    _positionController.dispose();
    _locationController.dispose();
    _websiteController.dispose();
    _salaryMinController.dispose();
    _salaryMaxController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  ApplicationFormInput _buildInput() {
    return ApplicationFormInput(
      companyName: _companyController.text,
      positionTitle: _positionController.text,
      website: _websiteController.text,
      salaryMin: _salaryMinController.text,
      salaryMax: _salaryMaxController.text,
    );
  }

  Map<String, String> _validateStep(int step) {
    final l10n = context.l10n;
    final raw = step == 0
        ? ApplicationFormValidator.validateBasics(_buildInput())
        : ApplicationFormValidator.validateDetails(_buildInput());
    return {
      for (final entry in raw.entries)
        entry.key: entry.value.localizedMessage(l10n),
    };
  }

  void _handleStepTap(int index) {
    if (_isSubmitting || index == _step) return;
    if (index > _step) {
      final errors = _validateStep(_step);
      if (errors.isNotEmpty) {
        setState(() => _fieldErrors = errors);
        return;
      }
    }
    setState(() {
      _fieldErrors = const {};
      _step = index;
    });
  }

  Future<void> _handlePrimaryAction() async {
    if (_isSubmitting) return;

    final errors = _validateStep(_step);
    if (errors.isNotEmpty) {
      setState(() {
        _fieldErrors = errors;
        _submitError = null;
      });
      return;
    }

    if (_step < _lastStep) {
      setState(() {
        _fieldErrors = const {};
        _step += 1;
      });
      return;
    }

    setState(() {
      _fieldErrors = const {};
      _submitError = null;
      _isSubmitting = true;
    });

    final parsedSalaryMin = ApplicationFormValidator.tryParseSalary(
      _salaryMinController.text,
    );
    final parsedSalaryMax = ApplicationFormValidator.tryParseSalary(
      _salaryMaxController.text,
    );
    final hasSalary = parsedSalaryMin != null || parsedSalaryMax != null;

    final payload = UpdateApplicationRequest(
      companyName: _companyController.text.trim(),
      positionTitle: _positionController.text.trim(),
      status: widget.existing.status,
      employmentType: _employmentType,
      workplaceType: _workplaceType,
      jobLocation: _optionalTrimmed(_locationController.text),
      companyWebsite: _optionalTrimmed(_websiteController.text),
      salaryMin: parsedSalaryMin,
      salaryMax: parsedSalaryMax,
      salaryCurrency: _optionalTrimmed(_currency),
      salaryPeriod: hasSalary ? _salaryPeriod : null,
      notes: _optionalTrimmed(_notesController.text),
    );

    try {
      await widget.onSubmit(payload);
      if (mounted) {
        Navigator.of(context).pop(true);
      }
    } catch (error) {
      if (!mounted) return;
      final serverFieldErrors = <String, String>{};
      if (error is ValidationException) {
        for (final detail in error.details) {
          final key = detail.field == 'companyWebsite'
              ? 'website'
              : detail.field;
          if (detail.message.isNotEmpty) {
            serverFieldErrors[key] = detail.message;
          }
        }
      }

      setState(() {
        _isSubmitting = false;
        _fieldErrors = serverFieldErrors;
        _submitError = humanizeApplicationError(error, context.l10n);
      });
    }
  }

  String? _optionalTrimmed(String raw) {
    final trimmed = raw.trim();
    return trimmed.isEmpty ? null : trimmed;
  }

  static String _formatEditableSalary(double? value) {
    if (value == null) return '';
    return value % 1 == 0 ? value.toStringAsFixed(0) : value.toString();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = context.l10n;
    final theme = Theme.of(context);
    final bottomInset = MediaQuery.viewInsetsOf(context).bottom;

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
                l10n.applicationFormEditTitle,
                style: theme.textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 12),
              SegmentedButton<int>(
                showSelectedIcon: false,
                segments: [
                  ButtonSegment(
                    value: 0,
                    label: Text(l10n.applicationFormStepBasics),
                  ),
                  ButtonSegment(
                    value: 1,
                    label: Text(l10n.applicationFormStepDetails),
                  ),
                ],
                selected: {_step},
                onSelectionChanged: (selection) =>
                    _handleStepTap(selection.first),
              ),
              const SizedBox(height: 12),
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
                  child: _step == 0
                      ? _buildBasicsStep(theme)
                      : _buildDetailsStep(theme),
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
                      child: Text(l10n.applicationFormCancel),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: FilledButton(
                      onPressed: _isSubmitting ? null : _handlePrimaryAction,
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
                              _step < _lastStep
                                  ? l10n.applicationFormNext
                                  : l10n.applicationFormSave,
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

  Widget _buildBasicsStep(ThemeData theme) {
    final l10n = context.l10n;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          l10n.applicationFormStepHintBasics,
          style: theme.textTheme.bodySmall?.copyWith(
            color: theme.colorScheme.onSurfaceVariant,
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          controller: _companyController,
          enabled: !_isSubmitting,
          textInputAction: TextInputAction.next,
          decoration: InputDecoration(
            labelText: '${l10n.applicationFormCompanyName} *',
            hintText: l10n.applicationFormCompanyNamePlaceholder,
            errorText: _fieldErrors['companyName'],
          ),
        ),
        const SizedBox(height: 14),
        TextField(
          controller: _positionController,
          enabled: !_isSubmitting,
          textInputAction: TextInputAction.done,
          decoration: InputDecoration(
            labelText: '${l10n.applicationFormPositionTitle} *',
            hintText: l10n.applicationFormPositionTitlePlaceholder,
            errorText: _fieldErrors['positionTitle'],
          ),
        ),
        const SizedBox(height: 14),
        DropdownButtonFormField<EmploymentType?>(
          initialValue: _employmentType,
          isExpanded: true,
          decoration: InputDecoration(
            labelText: l10n.applicationFormEmploymentType,
          ),
          items: [
            DropdownMenuItem<EmploymentType?>(
              value: null,
              child: Text(l10n.applicationFormNone),
            ),
            for (final type in EmploymentType.values)
              DropdownMenuItem<EmploymentType?>(
                value: type,
                child: Text(type.localizedLabel(l10n)),
              ),
          ],
          onChanged: _isSubmitting
              ? null
              : (value) => setState(() => _employmentType = value),
        ),
        const SizedBox(height: 14),
        DropdownButtonFormField<WorkplaceType?>(
          initialValue: _workplaceType,
          isExpanded: true,
          decoration: InputDecoration(
            labelText: l10n.applicationFormWorkplaceType,
          ),
          items: [
            DropdownMenuItem<WorkplaceType?>(
              value: null,
              child: Text(l10n.applicationFormNone),
            ),
            for (final type in WorkplaceType.values)
              DropdownMenuItem<WorkplaceType?>(
                value: type,
                child: Text(type.localizedLabel(l10n)),
              ),
          ],
          onChanged: _isSubmitting
              ? null
              : (value) => setState(() => _workplaceType = value),
        ),
        const SizedBox(height: 4),
      ],
    );
  }

  Widget _buildDetailsStep(ThemeData theme) {
    final l10n = context.l10n;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          l10n.applicationFormStepHintDetails,
          style: theme.textTheme.bodySmall?.copyWith(
            color: theme.colorScheme.onSurfaceVariant,
          ),
        ),
        const SizedBox(height: 12),
        TextField(
          controller: _locationController,
          enabled: !_isSubmitting,
          textInputAction: TextInputAction.next,
          decoration: InputDecoration(
            labelText: l10n.applicationFormLocation,
            hintText: l10n.applicationFormLocationPlaceholder,
          ),
        ),
        const SizedBox(height: 14),
        TextField(
          controller: _websiteController,
          enabled: !_isSubmitting,
          keyboardType: TextInputType.url,
          textInputAction: TextInputAction.next,
          decoration: InputDecoration(
            labelText: l10n.applicationFormWebsite,
            hintText: l10n.applicationFormWebsitePlaceholder,
            errorText: _fieldErrors['website'],
          ),
        ),
        const SizedBox(height: 14),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: TextField(
                controller: _salaryMinController,
                enabled: !_isSubmitting,
                keyboardType: const TextInputType.numberWithOptions(
                  decimal: true,
                ),
                inputFormatters: [
                  FilteringTextInputFormatter.allow(RegExp(r'[0-9.]')),
                ],
                decoration: InputDecoration(
                  labelText: l10n.applicationFormSalaryMin,
                  errorText: _fieldErrors['salaryMin'],
                ),
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: TextField(
                controller: _salaryMaxController,
                enabled: !_isSubmitting,
                keyboardType: const TextInputType.numberWithOptions(
                  decimal: true,
                ),
                inputFormatters: [
                  FilteringTextInputFormatter.allow(RegExp(r'[0-9.]')),
                ],
                decoration: InputDecoration(
                  labelText: l10n.applicationFormSalaryMax,
                  errorText: _fieldErrors['salaryMax'],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: DropdownButtonFormField<String>(
                initialValue: _currency,
                isExpanded: true,
                decoration: InputDecoration(
                  labelText: l10n.applicationFormCurrency,
                ),
                items: [
                  for (final code in _currencyOptions)
                    DropdownMenuItem<String>(value: code, child: Text(code)),
                ],
                onChanged: _isSubmitting
                    ? null
                    : (value) {
                        if (value != null) {
                          setState(() => _currency = value);
                        }
                      },
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: DropdownButtonFormField<SalaryPeriod?>(
                initialValue: _salaryPeriod,
                isExpanded: true,
                decoration: InputDecoration(
                  labelText: l10n.applicationFormSalaryPeriod,
                ),
                items: [
                  DropdownMenuItem<SalaryPeriod?>(
                    value: null,
                    child: Text(l10n.applicationFormNone),
                  ),
                  for (final period in SalaryPeriod.values)
                    DropdownMenuItem<SalaryPeriod?>(
                      value: period,
                      child: Text(period.localizedLabel(l10n)),
                    ),
                ],
                onChanged: _isSubmitting
                    ? null
                    : (value) => setState(() => _salaryPeriod = value),
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),
        TextField(
          controller: _notesController,
          enabled: !_isSubmitting,
          minLines: 3,
          maxLines: 5,
          decoration: InputDecoration(
            labelText: l10n.applicationFormNotes,
            alignLabelWithHint: true,
          ),
        ),
        const SizedBox(height: 4),
      ],
    );
  }
}

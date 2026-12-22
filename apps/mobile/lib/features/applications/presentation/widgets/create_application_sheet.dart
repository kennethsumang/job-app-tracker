import 'package:material_ui/material_ui.dart';
import 'package:mobile/core/l10n/l10n_extension.dart';
import 'package:mobile/features/applications/application/application_error_humanizer.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/data/validators/application_form_validator.dart';

/// Compact one-step modal bottom sheet for quickly adding a new job
/// application (in `DRAFT` status), mirroring
/// `CreateApplicationFormDialog.tsx` in the React app.
class CreateApplicationSheet extends StatefulWidget {
  const CreateApplicationSheet({super.key, required this.onSubmit});

  final Future<void> Function(CreateApplicationRequest payload) onSubmit;

  static Future<bool?> show(
    BuildContext context, {
    required Future<void> Function(CreateApplicationRequest payload) onSubmit,
  }) {
    return showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      showDragHandle: true,
      builder: (_) => CreateApplicationSheet(onSubmit: onSubmit),
    );
  }

  @override
  State<CreateApplicationSheet> createState() => _CreateApplicationSheetState();
}

class _CreateApplicationSheetState extends State<CreateApplicationSheet> {
  final _companyController = TextEditingController();
  final _positionController = TextEditingController();
  EmploymentType? _employmentType;
  WorkplaceType? _workplaceType;
  Map<String, ApplicationFormFieldError> _errors = const {};
  String? _submitError;
  bool _isSubmitting = false;

  @override
  void dispose() {
    _companyController.dispose();
    _positionController.dispose();
    super.dispose();
  }

  Future<void> _handleSubmit() async {
    if (_isSubmitting) return;
    final errors = ApplicationFormValidator.validateBasics(
      ApplicationFormInput(
        companyName: _companyController.text,
        positionTitle: _positionController.text,
      ),
    );

    if (errors.isNotEmpty) {
      setState(() {
        _errors = errors;
        _submitError = null;
      });
      return;
    }

    setState(() {
      _errors = const {};
      _submitError = null;
      _isSubmitting = true;
    });

    try {
      await widget.onSubmit(
        CreateApplicationRequest(
          companyName: _companyController.text.trim(),
          positionTitle: _positionController.text.trim(),
          status: ApplicationStatus.draft,
          employmentType: _employmentType,
          workplaceType: _workplaceType,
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
    final bottomInset = MediaQuery.viewInsetsOf(context).bottom;

    return PopScope(
      canPop: !_isSubmitting,
      child: Padding(
        padding: EdgeInsets.fromLTRB(20, 0, 20, 20 + bottomInset),
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                l10n.applicationFormCreateTitle,
                style: theme.textTheme.titleLarge?.copyWith(
                  fontWeight: FontWeight.w700,
                ),
              ),
              const SizedBox(height: 16),
              if (_submitError != null) ...[
                _SheetErrorBanner(message: _submitError!),
                const SizedBox(height: 12),
              ],
              TextField(
                controller: _companyController,
                enabled: !_isSubmitting,
                autofocus: true,
                textInputAction: TextInputAction.next,
                decoration: InputDecoration(
                  labelText: '${l10n.applicationFormCompanyName} *',
                  hintText: l10n.applicationFormCompanyNamePlaceholder,
                  errorText: _errors['companyName']?.localizedMessage(l10n),
                ),
              ),
              const SizedBox(height: 14),
              TextField(
                controller: _positionController,
                enabled: !_isSubmitting,
                textInputAction: TextInputAction.done,
                onSubmitted: (_) => _handleSubmit(),
                decoration: InputDecoration(
                  labelText: '${l10n.applicationFormPositionTitle} *',
                  hintText: l10n.applicationFormPositionTitlePlaceholder,
                  errorText: _errors['positionTitle']?.localizedMessage(l10n),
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
              const SizedBox(height: 20),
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
                          : Text(l10n.applicationFormCreate),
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

class _SheetErrorBanner extends StatelessWidget {
  const _SheetErrorBanner({required this.message});

  final String message;

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    return Semantics(
      liveRegion: true,
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: colorScheme.errorContainer,
          borderRadius: BorderRadius.circular(8),
        ),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          child: Row(
            children: [
              Icon(
                Icons.error_outline_rounded,
                size: 18,
                color: colorScheme.onErrorContainer,
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  message,
                  style: TextStyle(color: colorScheme.onErrorContainer),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

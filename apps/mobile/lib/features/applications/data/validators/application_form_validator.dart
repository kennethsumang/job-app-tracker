import 'package:mobile/core/l10n/app_localizations.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';

/// Raw string input collected from the Create / Edit application forms.
class ApplicationFormInput {
  const ApplicationFormInput({
    required this.companyName,
    required this.positionTitle,
    this.website = '',
    this.salaryMin = '',
    this.salaryMax = '',
  });

  final String companyName;
  final String positionTitle;
  final String website;
  final String salaryMin;
  final String salaryMax;
}

/// Client-side validation error keys mirroring the web Zod validator and
/// NestJS `CreateApplicationDto` / `UpdateApplicationDto`.
enum ApplicationFormFieldError {
  companyNameRequired,
  positionTitleRequired,
  invalidWebsite,
  salaryInvalidNumber,
  salaryNegative,
  salaryExceedsMax,
  salaryRangeInvalid;

  String localizedMessage(AppLocalizations l10n) {
    return switch (this) {
      ApplicationFormFieldError.companyNameRequired =>
        l10n.applicationFormErrorCompanyName,
      ApplicationFormFieldError.positionTitleRequired =>
        l10n.applicationFormErrorPositionTitle,
      ApplicationFormFieldError.invalidWebsite =>
        l10n.applicationFormErrorWebsite,
      ApplicationFormFieldError.salaryInvalidNumber =>
        l10n.applicationFormErrorSalaryNumber,
      ApplicationFormFieldError.salaryNegative =>
        l10n.applicationFormErrorSalaryNegative,
      ApplicationFormFieldError.salaryExceedsMax =>
        l10n.applicationFormErrorSalaryMaxValue,
      ApplicationFormFieldError.salaryRangeInvalid =>
        l10n.applicationFormErrorSalaryRange,
    };
  }
}

/// Pure validator for Create / Edit job application forms.
abstract final class ApplicationFormValidator {
  static final RegExp _intPattern = RegExp(r'^-?\d+$');

  /// Validates Step 1 (Basics): required company name and position title.
  static Map<String, ApplicationFormFieldError> validateBasics(
    ApplicationFormInput input,
  ) {
    final errors = <String, ApplicationFormFieldError>{};
    if (input.companyName.trim().isEmpty) {
      errors['companyName'] = ApplicationFormFieldError.companyNameRequired;
    }
    if (input.positionTitle.trim().isEmpty) {
      errors['positionTitle'] = ApplicationFormFieldError.positionTitleRequired;
    }
    return errors;
  }

  /// Validates Step 2 (Details): optional `http(s)` website URL and optional
  /// non-negative integer salary bounds (`salaryMax >= salaryMin`).
  static Map<String, ApplicationFormFieldError> validateDetails(
    ApplicationFormInput input,
  ) {
    final errors = <String, ApplicationFormFieldError>{};

    final trimmedWebsite = input.website.trim();
    if (trimmedWebsite.isNotEmpty && !isValidHttpUrl(trimmedWebsite)) {
      errors['website'] = ApplicationFormFieldError.invalidWebsite;
    }

    final minResult = _validateSalary(input.salaryMin);
    if (minResult != null) {
      errors['salaryMin'] = minResult;
    }

    final maxResult = _validateSalary(input.salaryMax);
    if (maxResult != null) {
      errors['salaryMax'] = maxResult;
    }

    if (minResult == null && maxResult == null) {
      final minVal = tryParseSalary(input.salaryMin);
      final maxVal = tryParseSalary(input.salaryMax);
      if (minVal != null && maxVal != null && maxVal < minVal) {
        errors['salaryMax'] = ApplicationFormFieldError.salaryRangeInvalid;
      }
    }

    return errors;
  }

  /// Strictly accepts only `http://` or `https://` URLs with a non-empty host.
  /// Rejects dangerous schemes like `javascript:`, `data:`, or `file:`.
  static bool isValidHttpUrl(String value) {
    final uri = Uri.tryParse(value.trim());
    if (uri == null || !uri.hasScheme || !uri.hasAuthority) return false;
    final scheme = uri.scheme.toLowerCase();
    return (scheme == 'http' || scheme == 'https') && uri.host.isNotEmpty;
  }

  static int? tryParseSalary(String raw) {
    final trimmed = raw.trim();
    if (trimmed.isEmpty) return null;
    if (!_intPattern.hasMatch(trimmed)) return null;
    return int.tryParse(trimmed);
  }

  static ApplicationFormFieldError? _validateSalary(String raw) {
    final trimmed = raw.trim();
    if (trimmed.isEmpty) return null;
    if (!_intPattern.hasMatch(trimmed)) {
      return ApplicationFormFieldError.salaryInvalidNumber;
    }
    final parsed = int.tryParse(trimmed);
    if (parsed == null) {
      return trimmed.startsWith('-')
          ? ApplicationFormFieldError.salaryNegative
          : ApplicationFormFieldError.salaryExceedsMax;
    }
    if (parsed < 0) {
      return ApplicationFormFieldError.salaryNegative;
    }
    if (parsed > kMaxSalaryValue) {
      return ApplicationFormFieldError.salaryExceedsMax;
    }
    return null;
  }
}

import 'package:json_annotation/json_annotation.dart';
import 'package:mobile/core/l10n/app_localizations.dart';

/// Default page size requested from `GET /api/applications` on mobile.
const int kDefaultPageSize = 20;

/// Maximum length accepted by the API's `ListApplicationsQueryDto.search`.
const int kMaxSearchLength = 200;

/// Maximum salary accepted by the API's `numeric(12, 2)` columns.
const double kMaxSalaryValue = 9999999999.99;

/// Default salary period used when no user preference has been loaded yet.
const SalaryPeriod kDefaultSalaryPeriod = SalaryPeriod.monthly;

/// Common ISO-4217 currency codes supported by the API.
const List<String> kCommonCurrencies = [
  'AUD',
  'BRL',
  'CAD',
  'CHF',
  'CNY',
  'DKK',
  'EUR',
  'GBP',
  'HKD',
  'INR',
  'JPY',
  'KRW',
  'MXN',
  'NOK',
  'NZD',
  'PHP',
  'SEK',
  'SGD',
  'USD',
  'ZAR',
];

/// Job application pipeline statuses in display order, matching the backend
/// `applicationStatusEnum` and `apps/web`'s `JOB_APPLICATION_STATUSES`.
@JsonEnum(fieldRename: FieldRename.screamingSnake)
enum ApplicationStatus {
  draft('DRAFT'),
  applied('APPLIED'),
  screening('SCREENING'),
  interview('INTERVIEW'),
  technicalInterview('TECHNICAL_INTERVIEW'),
  finalInterview('FINAL_INTERVIEW'),
  offer('OFFER'),
  accepted('ACCEPTED'),
  rejected('REJECTED'),
  withdrawn('WITHDRAWN');

  const ApplicationStatus(this.apiValue);

  final String apiValue;

  static final Map<String, ApplicationStatus> _byApiValue = {
    for (final status in ApplicationStatus.values) status.apiValue: status,
  };

  /// Parses a single raw status string (case-insensitive), returning `null`
  /// for unknown values so untrusted route params can never reach the API.
  static ApplicationStatus? tryParse(String raw) {
    return _byApiValue[raw.trim().toUpperCase()];
  }

  /// Parses a comma-separated `?statuses=` query param (e.g.
  /// `APPLIED,INTERVIEW`), dropping unknown tokens and duplicates while
  /// preserving order.
  static List<ApplicationStatus> parseQueryParam(String raw) {
    final seen = <ApplicationStatus>{};
    final result = <ApplicationStatus>[];
    for (final part in raw.split(',')) {
      final parsed = tryParse(part);
      if (parsed != null && seen.add(parsed)) {
        result.add(parsed);
      }
    }
    return List.unmodifiable(result);
  }

  String localizedLabel(AppLocalizations l10n) {
    return switch (this) {
      ApplicationStatus.draft => l10n.statusDraft,
      ApplicationStatus.applied => l10n.statusApplied,
      ApplicationStatus.screening => l10n.statusScreening,
      ApplicationStatus.interview => l10n.statusInterview,
      ApplicationStatus.technicalInterview => l10n.statusTechnicalInterview,
      ApplicationStatus.finalInterview => l10n.statusFinalInterview,
      ApplicationStatus.offer => l10n.statusOffer,
      ApplicationStatus.accepted => l10n.statusAccepted,
      ApplicationStatus.rejected => l10n.statusRejected,
      ApplicationStatus.withdrawn => l10n.statusWithdrawn,
    };
  }
}

/// Employment types accepted by the backend API in display order.
@JsonEnum(fieldRename: FieldRename.screamingSnake)
enum EmploymentType {
  fullTime('FULL_TIME'),
  partTime('PART_TIME'),
  contract('CONTRACT'),
  internship('INTERNSHIP'),
  temporary('TEMPORARY'),
  freelance('FREELANCE');

  const EmploymentType(this.apiValue);

  final String apiValue;

  String localizedLabel(AppLocalizations l10n) {
    return switch (this) {
      EmploymentType.fullTime => l10n.employmentFullTime,
      EmploymentType.partTime => l10n.employmentPartTime,
      EmploymentType.contract => l10n.employmentContract,
      EmploymentType.internship => l10n.employmentInternship,
      EmploymentType.temporary => l10n.employmentTemporary,
      EmploymentType.freelance => l10n.employmentFreelance,
    };
  }
}

/// Workplace arrangements accepted by the backend API in display order.
@JsonEnum(fieldRename: FieldRename.screamingSnake)
enum WorkplaceType {
  remote('REMOTE'),
  hybrid('HYBRID'),
  onsite('ONSITE');

  const WorkplaceType(this.apiValue);

  final String apiValue;

  String localizedLabel(AppLocalizations l10n) {
    return switch (this) {
      WorkplaceType.remote => l10n.workplaceRemote,
      WorkplaceType.hybrid => l10n.workplaceHybrid,
      WorkplaceType.onsite => l10n.workplaceOnsite,
    };
  }
}

/// Salary periods accepted by the backend API in display order.
@JsonEnum(fieldRename: FieldRename.screamingSnake)
enum SalaryPeriod {
  hourly('HOURLY', 2080),
  daily('DAILY', 260),
  monthly('MONTHLY', 12),
  annual('ANNUAL', 1);

  const SalaryPeriod(this.apiValue, this.annualMultiplier);

  final String apiValue;

  /// Multiplier converting one unit of this period to an annual equivalent.
  final int annualMultiplier;

  static final Map<String, SalaryPeriod> _byApiValue = {
    for (final period in SalaryPeriod.values) period.apiValue: period,
  };

  /// Parses a raw API value (case-insensitive), returning `null` for unknown
  /// values.
  static SalaryPeriod? tryParse(String raw) {
    return _byApiValue[raw.trim().toUpperCase()];
  }

  String localizedLabel(AppLocalizations l10n) {
    return switch (this) {
      SalaryPeriod.hourly => l10n.salaryPeriodHourly,
      SalaryPeriod.daily => l10n.salaryPeriodDaily,
      SalaryPeriod.monthly => l10n.salaryPeriodMonthly,
      SalaryPeriod.annual => l10n.salaryPeriodAnnual,
    };
  }

  String localizedShortLabel(AppLocalizations l10n) {
    return switch (this) {
      SalaryPeriod.hourly => l10n.salaryPeriodShortHourly,
      SalaryPeriod.daily => l10n.salaryPeriodShortDaily,
      SalaryPeriod.monthly => l10n.salaryPeriodShortMonthly,
      SalaryPeriod.annual => l10n.salaryPeriodShortAnnual,
    };
  }
}

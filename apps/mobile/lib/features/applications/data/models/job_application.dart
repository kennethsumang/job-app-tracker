import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';

part 'job_application.freezed.dart';
part 'job_application.g.dart';

/// A job application returned by `/api/applications`.
@freezed
abstract class JobApplication with _$JobApplication {
  const JobApplication._();

  const factory JobApplication({
    required String id,
    required String userId,
    required String companyName,
    String? companyWebsite,
    required String positionTitle,
    String? jobLocation,
    EmploymentType? employmentType,
    WorkplaceType? workplaceType,
    double? salaryMin,
    double? salaryMax,
    String? salaryCurrency,
    SalaryPeriod? salaryPeriod,
    required ApplicationStatus status,
    DateTime? appliedAt,
    DateTime? lastContactedAt,
    DateTime? offerDeadline,
    DateTime? rejectedAt,
    String? recruiterName,
    String? recruiterEmail,
    String? recruiterPhone,
    String? jobPostingUrl,
    String? coverLetterUrl,
    String? source,
    String? notes,
    required DateTime createdAt,
    required DateTime updatedAt,
    DateTime? deletedAt,
  }) = _JobApplication;

  bool get isDeleted => deletedAt != null;

  factory JobApplication.fromJson(Map<String, dynamic> json) =>
      _$JobApplicationFromJson(json);
}

/// Paginated wrapper returned by `GET /api/applications`.
@freezed
abstract class PaginatedApplications with _$PaginatedApplications {
  const factory PaginatedApplications({
    required List<JobApplication> data,
    required int count,
  }) = _PaginatedApplications;

  factory PaginatedApplications.fromJson(Map<String, dynamic> json) =>
      _$PaginatedApplicationsFromJson(json);
}

/// Active filters for the job applications list.
///
/// Kept separate from pagination cursor state so changing filters always
/// resets back to page 1 cleanly.
@freezed
abstract class ApplicationFilters with _$ApplicationFilters {
  const ApplicationFilters._();

  const factory ApplicationFilters({
    String? search,
    @Default(<ApplicationStatus>[]) List<ApplicationStatus> statuses,
    @Default(false) bool showDeleted,
  }) = _ApplicationFilters;

  /// Normalized search term trimmed and capped at [kMaxSearchLength].
  String? get normalizedSearch {
    final trimmed = search?.trim() ?? '';
    if (trimmed.isEmpty) return null;
    return trimmed.length > kMaxSearchLength
        ? trimmed.substring(0, kMaxSearchLength)
        : trimmed;
  }

  /// Number of active filter groups inside the filter sheet (matches React).
  int get activeDrawerFilterCount =>
      (statuses.isNotEmpty ? 1 : 0) + (showDeleted ? 1 : 0);

  bool get hasAnyFilter =>
      normalizedSearch != null || activeDrawerFilterCount > 0;

  /// Deterministic cache key so equivalent filters share the same SWR entry.
  String get cacheKey {
    final sortedStatuses = statuses.map((s) => s.apiValue).toList()..sort();
    final query = normalizedSearch ?? '';
    return 'q=$query|s=${sortedStatuses.join(',')}|d=${showDeleted ? 1 : 0}';
  }
}

/// Payload sent to `POST /api/applications`.
@freezed
abstract class CreateApplicationRequest with _$CreateApplicationRequest {
  const factory CreateApplicationRequest({
    required String companyName,
    required String positionTitle,
    @Default(ApplicationStatus.draft) ApplicationStatus status,
    @JsonKey(includeIfNull: false) EmploymentType? employmentType,
    @JsonKey(includeIfNull: false) WorkplaceType? workplaceType,
    @JsonKey(includeIfNull: false) String? jobLocation,
    @JsonKey(includeIfNull: false) String? companyWebsite,
    @JsonKey(includeIfNull: false) double? salaryMin,
    @JsonKey(includeIfNull: false) double? salaryMax,
    @JsonKey(includeIfNull: false) String? salaryCurrency,
    @JsonKey(includeIfNull: false) SalaryPeriod? salaryPeriod,
    @JsonKey(includeIfNull: false) String? notes,
  }) = _CreateApplicationRequest;

  factory CreateApplicationRequest.fromJson(Map<String, dynamic> json) =>
      _$CreateApplicationRequestFromJson(json);
}

/// Payload sent to `PATCH /api/applications/:id`.
@freezed
abstract class UpdateApplicationRequest with _$UpdateApplicationRequest {
  const factory UpdateApplicationRequest({
    @JsonKey(includeIfNull: false) String? companyName,
    @JsonKey(includeIfNull: false) String? positionTitle,
    @JsonKey(includeIfNull: false) ApplicationStatus? status,
    @JsonKey(includeIfNull: false) EmploymentType? employmentType,
    @JsonKey(includeIfNull: false) WorkplaceType? workplaceType,
    @JsonKey(includeIfNull: false) String? jobLocation,
    @JsonKey(includeIfNull: false) String? companyWebsite,
    @JsonKey(includeIfNull: false) double? salaryMin,
    @JsonKey(includeIfNull: false) double? salaryMax,
    @JsonKey(includeIfNull: false) String? salaryCurrency,
    @JsonKey(includeIfNull: false) SalaryPeriod? salaryPeriod,
    @JsonKey(includeIfNull: false) String? notes,
  }) = _UpdateApplicationRequest;

  factory UpdateApplicationRequest.fromJson(Map<String, dynamic> json) =>
      _$UpdateApplicationRequestFromJson(json);
}

/// Payload sent to `PATCH /api/applications/:id/status`.
@freezed
abstract class UpdateApplicationStatusRequest
    with _$UpdateApplicationStatusRequest {
  const factory UpdateApplicationStatusRequest({
    required ApplicationStatus status,
    @JsonKey(includeIfNull: false) String? changedAt,
  }) = _UpdateApplicationStatusRequest;

  factory UpdateApplicationStatusRequest.fromJson(Map<String, dynamic> json) =>
      _$UpdateApplicationStatusRequestFromJson(json);
}

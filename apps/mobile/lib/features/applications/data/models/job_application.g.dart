// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'job_application.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_JobApplication _$JobApplicationFromJson(Map<String, dynamic> json) =>
    _JobApplication(
      id: json['id'] as String,
      userId: json['userId'] as String,
      companyName: json['companyName'] as String,
      companyWebsite: json['companyWebsite'] as String?,
      positionTitle: json['positionTitle'] as String,
      jobLocation: json['jobLocation'] as String?,
      employmentType: $enumDecodeNullable(
        _$EmploymentTypeEnumMap,
        json['employmentType'],
      ),
      workplaceType: $enumDecodeNullable(
        _$WorkplaceTypeEnumMap,
        json['workplaceType'],
      ),
      salaryMin: (json['salaryMin'] as num?)?.toDouble(),
      salaryMax: (json['salaryMax'] as num?)?.toDouble(),
      salaryCurrency: json['salaryCurrency'] as String?,
      salaryPeriod: $enumDecodeNullable(
        _$SalaryPeriodEnumMap,
        json['salaryPeriod'],
      ),
      status: $enumDecode(_$ApplicationStatusEnumMap, json['status']),
      appliedAt: json['appliedAt'] == null
          ? null
          : DateTime.parse(json['appliedAt'] as String),
      lastContactedAt: json['lastContactedAt'] == null
          ? null
          : DateTime.parse(json['lastContactedAt'] as String),
      offerDeadline: json['offerDeadline'] == null
          ? null
          : DateTime.parse(json['offerDeadline'] as String),
      rejectedAt: json['rejectedAt'] == null
          ? null
          : DateTime.parse(json['rejectedAt'] as String),
      recruiterName: json['recruiterName'] as String?,
      recruiterEmail: json['recruiterEmail'] as String?,
      recruiterPhone: json['recruiterPhone'] as String?,
      jobPostingUrl: json['jobPostingUrl'] as String?,
      coverLetterUrl: json['coverLetterUrl'] as String?,
      source: json['source'] as String?,
      notes: json['notes'] as String?,
      createdAt: DateTime.parse(json['createdAt'] as String),
      updatedAt: DateTime.parse(json['updatedAt'] as String),
      deletedAt: json['deletedAt'] == null
          ? null
          : DateTime.parse(json['deletedAt'] as String),
    );

Map<String, dynamic> _$JobApplicationToJson(_JobApplication instance) =>
    <String, dynamic>{
      'id': instance.id,
      'userId': instance.userId,
      'companyName': instance.companyName,
      'companyWebsite': instance.companyWebsite,
      'positionTitle': instance.positionTitle,
      'jobLocation': instance.jobLocation,
      'employmentType': _$EmploymentTypeEnumMap[instance.employmentType],
      'workplaceType': _$WorkplaceTypeEnumMap[instance.workplaceType],
      'salaryMin': instance.salaryMin,
      'salaryMax': instance.salaryMax,
      'salaryCurrency': instance.salaryCurrency,
      'salaryPeriod': _$SalaryPeriodEnumMap[instance.salaryPeriod],
      'status': _$ApplicationStatusEnumMap[instance.status]!,
      'appliedAt': instance.appliedAt?.toIso8601String(),
      'lastContactedAt': instance.lastContactedAt?.toIso8601String(),
      'offerDeadline': instance.offerDeadline?.toIso8601String(),
      'rejectedAt': instance.rejectedAt?.toIso8601String(),
      'recruiterName': instance.recruiterName,
      'recruiterEmail': instance.recruiterEmail,
      'recruiterPhone': instance.recruiterPhone,
      'jobPostingUrl': instance.jobPostingUrl,
      'coverLetterUrl': instance.coverLetterUrl,
      'source': instance.source,
      'notes': instance.notes,
      'createdAt': instance.createdAt.toIso8601String(),
      'updatedAt': instance.updatedAt.toIso8601String(),
      'deletedAt': instance.deletedAt?.toIso8601String(),
    };

const _$EmploymentTypeEnumMap = {
  EmploymentType.fullTime: 'FULL_TIME',
  EmploymentType.partTime: 'PART_TIME',
  EmploymentType.contract: 'CONTRACT',
  EmploymentType.internship: 'INTERNSHIP',
  EmploymentType.temporary: 'TEMPORARY',
  EmploymentType.freelance: 'FREELANCE',
};

const _$WorkplaceTypeEnumMap = {
  WorkplaceType.remote: 'REMOTE',
  WorkplaceType.hybrid: 'HYBRID',
  WorkplaceType.onsite: 'ONSITE',
};

const _$SalaryPeriodEnumMap = {
  SalaryPeriod.hourly: 'HOURLY',
  SalaryPeriod.daily: 'DAILY',
  SalaryPeriod.monthly: 'MONTHLY',
  SalaryPeriod.annual: 'ANNUAL',
};

const _$ApplicationStatusEnumMap = {
  ApplicationStatus.draft: 'DRAFT',
  ApplicationStatus.applied: 'APPLIED',
  ApplicationStatus.screening: 'SCREENING',
  ApplicationStatus.interview: 'INTERVIEW',
  ApplicationStatus.technicalInterview: 'TECHNICAL_INTERVIEW',
  ApplicationStatus.finalInterview: 'FINAL_INTERVIEW',
  ApplicationStatus.offer: 'OFFER',
  ApplicationStatus.accepted: 'ACCEPTED',
  ApplicationStatus.rejected: 'REJECTED',
  ApplicationStatus.withdrawn: 'WITHDRAWN',
};

_PaginatedApplications _$PaginatedApplicationsFromJson(
  Map<String, dynamic> json,
) => _PaginatedApplications(
  data: (json['data'] as List<dynamic>)
      .map((e) => JobApplication.fromJson(e as Map<String, dynamic>))
      .toList(),
  count: (json['count'] as num).toInt(),
);

Map<String, dynamic> _$PaginatedApplicationsToJson(
  _PaginatedApplications instance,
) => <String, dynamic>{'data': instance.data, 'count': instance.count};

_CreateApplicationRequest _$CreateApplicationRequestFromJson(
  Map<String, dynamic> json,
) => _CreateApplicationRequest(
  companyName: json['companyName'] as String,
  positionTitle: json['positionTitle'] as String,
  status:
      $enumDecodeNullable(_$ApplicationStatusEnumMap, json['status']) ??
      ApplicationStatus.draft,
  employmentType: $enumDecodeNullable(
    _$EmploymentTypeEnumMap,
    json['employmentType'],
  ),
  workplaceType: $enumDecodeNullable(
    _$WorkplaceTypeEnumMap,
    json['workplaceType'],
  ),
  jobLocation: json['jobLocation'] as String?,
  companyWebsite: json['companyWebsite'] as String?,
  salaryMin: (json['salaryMin'] as num?)?.toDouble(),
  salaryMax: (json['salaryMax'] as num?)?.toDouble(),
  salaryCurrency: json['salaryCurrency'] as String?,
  salaryPeriod: $enumDecodeNullable(
    _$SalaryPeriodEnumMap,
    json['salaryPeriod'],
  ),
  notes: json['notes'] as String?,
);

Map<String, dynamic> _$CreateApplicationRequestToJson(
  _CreateApplicationRequest instance,
) => <String, dynamic>{
  'companyName': instance.companyName,
  'positionTitle': instance.positionTitle,
  'status': _$ApplicationStatusEnumMap[instance.status]!,
  'employmentType': ?_$EmploymentTypeEnumMap[instance.employmentType],
  'workplaceType': ?_$WorkplaceTypeEnumMap[instance.workplaceType],
  'jobLocation': ?instance.jobLocation,
  'companyWebsite': ?instance.companyWebsite,
  'salaryMin': ?instance.salaryMin,
  'salaryMax': ?instance.salaryMax,
  'salaryCurrency': ?instance.salaryCurrency,
  'salaryPeriod': ?_$SalaryPeriodEnumMap[instance.salaryPeriod],
  'notes': ?instance.notes,
};

_UpdateApplicationRequest _$UpdateApplicationRequestFromJson(
  Map<String, dynamic> json,
) => _UpdateApplicationRequest(
  companyName: json['companyName'] as String?,
  positionTitle: json['positionTitle'] as String?,
  status: $enumDecodeNullable(_$ApplicationStatusEnumMap, json['status']),
  employmentType: $enumDecodeNullable(
    _$EmploymentTypeEnumMap,
    json['employmentType'],
  ),
  workplaceType: $enumDecodeNullable(
    _$WorkplaceTypeEnumMap,
    json['workplaceType'],
  ),
  jobLocation: json['jobLocation'] as String?,
  companyWebsite: json['companyWebsite'] as String?,
  salaryMin: (json['salaryMin'] as num?)?.toDouble(),
  salaryMax: (json['salaryMax'] as num?)?.toDouble(),
  salaryCurrency: json['salaryCurrency'] as String?,
  salaryPeriod: $enumDecodeNullable(
    _$SalaryPeriodEnumMap,
    json['salaryPeriod'],
  ),
  notes: json['notes'] as String?,
);

Map<String, dynamic> _$UpdateApplicationRequestToJson(
  _UpdateApplicationRequest instance,
) => <String, dynamic>{
  'companyName': ?instance.companyName,
  'positionTitle': ?instance.positionTitle,
  'status': ?_$ApplicationStatusEnumMap[instance.status],
  'employmentType': ?_$EmploymentTypeEnumMap[instance.employmentType],
  'workplaceType': ?_$WorkplaceTypeEnumMap[instance.workplaceType],
  'jobLocation': ?instance.jobLocation,
  'companyWebsite': ?instance.companyWebsite,
  'salaryMin': ?instance.salaryMin,
  'salaryMax': ?instance.salaryMax,
  'salaryCurrency': ?instance.salaryCurrency,
  'salaryPeriod': ?_$SalaryPeriodEnumMap[instance.salaryPeriod],
  'notes': ?instance.notes,
};

_UpdateApplicationStatusRequest _$UpdateApplicationStatusRequestFromJson(
  Map<String, dynamic> json,
) => _UpdateApplicationStatusRequest(
  status: $enumDecode(_$ApplicationStatusEnumMap, json['status']),
  changedAt: json['changedAt'] as String?,
);

Map<String, dynamic> _$UpdateApplicationStatusRequestToJson(
  _UpdateApplicationStatusRequest instance,
) => <String, dynamic>{
  'status': _$ApplicationStatusEnumMap[instance.status]!,
  'changedAt': ?instance.changedAt,
};

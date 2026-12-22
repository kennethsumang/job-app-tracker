// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'job_application_interview.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_JobApplicationInterview _$JobApplicationInterviewFromJson(
  Map<String, dynamic> json,
) => _JobApplicationInterview(
  id: json['id'] as String,
  applicationId: json['applicationId'] as String,
  type: $enumDecode(_$InterviewTypeEnumMap, json['type']),
  scheduledAt: json['scheduledAt'] == null
      ? null
      : DateTime.parse(json['scheduledAt'] as String),
  timezone: json['timezone'] as String?,
  location: json['location'] as String?,
  notes: json['notes'] as String?,
  createdAt: DateTime.parse(json['createdAt'] as String),
  updatedAt: json['updatedAt'] == null
      ? null
      : DateTime.parse(json['updatedAt'] as String),
);

Map<String, dynamic> _$JobApplicationInterviewToJson(
  _JobApplicationInterview instance,
) => <String, dynamic>{
  'id': instance.id,
  'applicationId': instance.applicationId,
  'type': _$InterviewTypeEnumMap[instance.type]!,
  'scheduledAt': instance.scheduledAt?.toIso8601String(),
  'timezone': instance.timezone,
  'location': instance.location,
  'notes': instance.notes,
  'createdAt': instance.createdAt.toIso8601String(),
  'updatedAt': instance.updatedAt?.toIso8601String(),
};

const _$InterviewTypeEnumMap = {
  InterviewType.screening: 'SCREENING',
  InterviewType.phone: 'PHONE',
  InterviewType.technical: 'TECHNICAL',
  InterviewType.finalRound: 'FINAL',
  InterviewType.hr: 'HR',
  InterviewType.other: 'OTHER',
};

_CreateInterviewRequest _$CreateInterviewRequestFromJson(
  Map<String, dynamic> json,
) => _CreateInterviewRequest(
  type: $enumDecode(_$InterviewTypeEnumMap, json['type']),
  scheduledAt: json['scheduledAt'] as String,
  timezone: json['timezone'] as String,
  location: json['location'] as String?,
  notes: json['notes'] as String?,
);

Map<String, dynamic> _$CreateInterviewRequestToJson(
  _CreateInterviewRequest instance,
) => <String, dynamic>{
  'type': _$InterviewTypeEnumMap[instance.type]!,
  'scheduledAt': instance.scheduledAt,
  'timezone': instance.timezone,
  'location': ?instance.location,
  'notes': ?instance.notes,
};

_UpdateInterviewRequest _$UpdateInterviewRequestFromJson(
  Map<String, dynamic> json,
) => _UpdateInterviewRequest(
  type: $enumDecodeNullable(_$InterviewTypeEnumMap, json['type']),
  scheduledAt: json['scheduledAt'] as String?,
  timezone: json['timezone'] as String?,
  location: json['location'] as String?,
  notes: json['notes'] as String?,
);

Map<String, dynamic> _$UpdateInterviewRequestToJson(
  _UpdateInterviewRequest instance,
) => <String, dynamic>{
  'type': ?_$InterviewTypeEnumMap[instance.type],
  'scheduledAt': ?instance.scheduledAt,
  'timezone': ?instance.timezone,
  'location': ?instance.location,
  'notes': ?instance.notes,
};

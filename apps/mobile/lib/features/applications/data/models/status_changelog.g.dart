// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'status_changelog.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_StatusChangelog _$StatusChangelogFromJson(Map<String, dynamic> json) =>
    _StatusChangelog(
      id: json['id'] as String,
      jobApplicationId: json['jobApplicationId'] as String,
      oldStatus: $enumDecode(_$ApplicationStatusEnumMap, json['oldStatus']),
      newStatus: $enumDecode(_$ApplicationStatusEnumMap, json['newStatus']),
      createdAt: DateTime.parse(json['createdAt'] as String),
    );

Map<String, dynamic> _$StatusChangelogToJson(_StatusChangelog instance) =>
    <String, dynamic>{
      'id': instance.id,
      'jobApplicationId': instance.jobApplicationId,
      'oldStatus': _$ApplicationStatusEnumMap[instance.oldStatus]!,
      'newStatus': _$ApplicationStatusEnumMap[instance.newStatus]!,
      'createdAt': instance.createdAt.toIso8601String(),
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

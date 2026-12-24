import 'package:freezed_annotation/freezed_annotation.dart';
import 'package:mobile/features/interviews/data/models/interview_enums.dart';

part 'job_application_interview.freezed.dart';
part 'job_application_interview.g.dart';

/// An interview returned by `/api/applications/:id/interviews`.
@freezed
abstract class JobApplicationInterview with _$JobApplicationInterview {
  const factory JobApplicationInterview({
    required String id,
    required String applicationId,
    required InterviewType type,
    DateTime? scheduledAt,
    String? timezone,
    String? location,
    String? notes,
    required DateTime createdAt,
    DateTime? updatedAt,
  }) = _JobApplicationInterview;

  factory JobApplicationInterview.fromJson(Map<String, dynamic> json) =>
      _$JobApplicationInterviewFromJson(json);
}

/// Payload sent to `POST /api/applications/:id/interviews`.
@freezed
abstract class CreateInterviewRequest with _$CreateInterviewRequest {
  const factory CreateInterviewRequest({
    required InterviewType type,
    required String scheduledAt,
    required String timezone,
    @JsonKey(includeIfNull: false) String? location,
    @JsonKey(includeIfNull: false) String? notes,
  }) = _CreateInterviewRequest;

  factory CreateInterviewRequest.fromJson(Map<String, dynamic> json) =>
      _$CreateInterviewRequestFromJson(json);
}

/// Payload sent to `PATCH /api/applications/:id/interviews/:interviewId`.
@freezed
abstract class UpdateInterviewRequest with _$UpdateInterviewRequest {
  const factory UpdateInterviewRequest({
    @JsonKey(includeIfNull: false) InterviewType? type,
    @JsonKey(includeIfNull: false) String? scheduledAt,
    @JsonKey(includeIfNull: false) String? timezone,
    @JsonKey(includeIfNull: false) String? location,
    @JsonKey(includeIfNull: false) String? notes,
  }) = _UpdateInterviewRequest;

  factory UpdateInterviewRequest.fromJson(Map<String, dynamic> json) =>
      _$UpdateInterviewRequestFromJson(json);
}

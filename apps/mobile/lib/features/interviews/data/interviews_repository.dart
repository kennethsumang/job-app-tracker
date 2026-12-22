import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/network/dio_provider.dart';
import 'package:mobile/features/interviews/data/models/job_application_interview.dart';

/// HTTP repository for interview endpoints under `/api/applications/:id/interviews`.
class InterviewsRepository {
  InterviewsRepository(this._dio);

  static const _applicationsPath = '/api/applications';

  final Dio _dio;

  /// Lists every interview belonging to [applicationId].
  Future<List<JobApplicationInterview>> listApplicationInterviews(
    String applicationId, {
    CancelToken? cancelToken,
  }) async {
    final encodedAppId = _encodeNonEmptyId(applicationId, 'applicationId');
    final path = '$_applicationsPath/$encodedAppId/interviews';
    try {
      final response = await _dio.get<dynamic>(path, cancelToken: cancelToken);
      final data = response.data;
      if (data is! List) {
        throw UnexpectedApiException(
          'Unexpected response payload from GET $path.',
        );
      }

      return data
          .map((item) => _parseInterview(item, 'GET $path'))
          .toList(growable: false);
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Creates an interview for [applicationId].
  Future<JobApplicationInterview> createInterview(
    String applicationId,
    CreateInterviewRequest payload,
  ) async {
    final encodedAppId = _encodeNonEmptyId(applicationId, 'applicationId');
    final path = '$_applicationsPath/$encodedAppId/interviews';
    try {
      final response = await _dio.post<dynamic>(path, data: payload.toJson());
      return _parseInterview(response.data, 'POST $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Partially updates an interview belonging to [applicationId].
  Future<JobApplicationInterview> updateInterview(
    String applicationId,
    String interviewId,
    UpdateInterviewRequest payload,
  ) async {
    final encodedAppId = _encodeNonEmptyId(applicationId, 'applicationId');
    final encodedInterviewId = _encodeNonEmptyId(interviewId, 'interviewId');
    final path =
        '$_applicationsPath/$encodedAppId/interviews/$encodedInterviewId';
    try {
      final response = await _dio.patch<dynamic>(path, data: payload.toJson());
      return _parseInterview(response.data, 'PATCH $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Deletes an interview (HTTP 204 No Content).
  Future<void> deleteInterview(String applicationId, String interviewId) async {
    final encodedAppId = _encodeNonEmptyId(applicationId, 'applicationId');
    final encodedInterviewId = _encodeNonEmptyId(interviewId, 'interviewId');
    final path =
        '$_applicationsPath/$encodedAppId/interviews/$encodedInterviewId';
    try {
      await _dio.delete<void>(path);
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  String _encodeNonEmptyId(String id, String label) {
    final trimmed = id.trim();
    if (trimmed.isEmpty) {
      throw UnexpectedApiException('Missing $label.');
    }
    return Uri.encodeComponent(trimmed);
  }

  JobApplicationInterview _parseInterview(Object? data, String context) {
    if (data is! Map<String, dynamic>) {
      throw UnexpectedApiException(
        'Unexpected response payload from $context.',
      );
    }
    return JobApplicationInterview.fromJson(data);
  }
}

final interviewsRepositoryProvider = Provider<InterviewsRepository>(
  (ref) => InterviewsRepository(ref.watch(dioProvider)),
);

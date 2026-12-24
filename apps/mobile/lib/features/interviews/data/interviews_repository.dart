import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/network/dio_provider.dart';
import 'package:mobile/core/utils/timezone_utils.dart';
import 'package:mobile/features/interviews/data/models/job_application_interview.dart';

/// HTTP repository for interview endpoints under `/api/applications/:id/interviews`
/// and `/api/interviews`.
class InterviewsRepository {
  InterviewsRepository(this._dio);

  static const _applicationsPath = '/api/applications';
  static const _interviewsPath = '/api/interviews';
  static const _upcomingPath = '/api/interviews/upcoming';

  final Dio _dio;

  /// Lists the authenticated user's interviews whose `scheduledAt` falls
  /// within `[fromUtc, toUtc]` (inclusive), ordered by `scheduledAt` ascending.
  ///
  /// Serializes [fromUtc] and [toUtc] as explicit UTC ISO-8601 (`...Z`)
  /// instants so the backend's `fromTimezoneToUtc` parses exact UTC moments
  /// without host-OS timezone ambiguity, alongside a normalized IANA [timezone].
  Future<List<JobApplicationInterview>> listInterviewsInRange({
    required DateTime fromUtc,
    required DateTime toUtc,
    required String timezone,
    CancelToken? cancelToken,
  }) async {
    final normalizedFrom = fromUtc.toUtc();
    final normalizedTo = toUtc.toUtc();
    if (normalizedTo.isBefore(normalizedFrom)) {
      throw ArgumentError.value(
        toUtc,
        'toUtc',
        'must not be before fromUtc',
      );
    }

    final normalizedTimezone =
        TimezoneUtils.normalizeIanaTimezone(timezone) ?? 'UTC';

    try {
      final response = await _dio.get<dynamic>(
        _interviewsPath,
        queryParameters: <String, dynamic>{
          'from': normalizedFrom.toIso8601String(),
          'to': normalizedTo.toIso8601String(),
          'timezone': normalizedTimezone,
        },
        cancelToken: cancelToken,
      );

      final data = response.data;
      if (data is! List) {
        throw const UnexpectedApiException(
          'Unexpected response payload from GET $_interviewsPath.',
        );
      }

      return data
          .map((item) => _parseInterview(item, 'GET $_interviewsPath'))
          .toList(growable: false);
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Lists the nearest [top] upcoming interviews on or after [from]
  /// (serialized in UTC ISO-8601 format with a normalized IANA [timezone]),
  /// ordered by `scheduledAt` ascending.
  Future<List<JobApplicationInterview>> listUpcomingInterviews({
    required DateTime from,
    required String timezone,
    int top = 1,
    CancelToken? cancelToken,
  }) async {
    if (top < 1) {
      throw ArgumentError.value(top, 'top', 'must be at least 1');
    }

    final normalizedTimezone =
        TimezoneUtils.normalizeIanaTimezone(timezone) ?? 'UTC';

    try {
      final response = await _dio.get<dynamic>(
        _upcomingPath,
        queryParameters: <String, dynamic>{
          'from': from.toUtc().toIso8601String(),
          'timezone': normalizedTimezone,
          'top': top,
        },
        cancelToken: cancelToken,
      );

      final data = response.data;
      if (data is! List) {
        throw const UnexpectedApiException(
          'Unexpected response payload from GET $_upcomingPath.',
        );
      }

      return data
          .map((item) => _parseInterview(item, 'GET $_upcomingPath'))
          .toList(growable: false);
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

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

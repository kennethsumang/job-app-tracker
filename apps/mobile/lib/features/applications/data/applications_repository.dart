import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/network/dio_provider.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/data/models/status_changelog.dart';

/// HTTP repository for the `/api/applications` endpoints.
class ApplicationsRepository {
  ApplicationsRepository(this._dio);

  static const _basePath = '/api/applications';

  final Dio _dio;

  /// Fetches a 1-indexed page of job applications matching [filters].
  Future<PaginatedApplications> listApplications({
    ApplicationFilters filters = const ApplicationFilters(),
    int page = 1,
    int limit = kDefaultPageSize,
    CancelToken? cancelToken,
  }) async {
    assert(page >= 1, 'page must be 1-indexed');
    assert(limit >= 1, 'limit must be positive');

    final queryParams = <String, dynamic>{'page': page, 'limit': limit};

    final normalizedSearch = filters.normalizedSearch;
    if (normalizedSearch != null) {
      queryParams['search'] = normalizedSearch;
    }
    if (filters.statuses.isNotEmpty) {
      queryParams['statuses'] = filters.statuses
          .map((status) => status.apiValue)
          .toList(growable: false);
    }
    if (filters.showDeleted) {
      queryParams['showDeleted'] = true;
    }

    try {
      final response = await _dio.get<dynamic>(
        _basePath,
        queryParameters: queryParams,
        options: Options(listFormat: ListFormat.multi),
        cancelToken: cancelToken,
      );

      final data = response.data;
      if (data is! Map<String, dynamic>) {
        throw const UnexpectedApiException(
          'Unexpected response payload from GET /api/applications.',
        );
      }

      return PaginatedApplications.fromJson(data);
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Counts the authenticated user's job applications matching [filters].
  ///
  /// Requests a single-row page so only the aggregate total is transferred.
  Future<int> getApplicationsCount({
    ApplicationFilters filters = const ApplicationFilters(),
    CancelToken? cancelToken,
  }) async {
    final response = await listApplications(
      filters: filters,
      page: 1,
      limit: 1,
      cancelToken: cancelToken,
    );
    return response.count;
  }

  /// Fetches a single job application by [id], including `appliedAt`.
  Future<JobApplication> getApplication(
    String id, {
    CancelToken? cancelToken,
  }) async {
    final encodedId = _encodeNonEmptyId(id);
    final path = '$_basePath/$encodedId';
    try {
      final response = await _dio.get<dynamic>(path, cancelToken: cancelToken);
      return _parseApplication(response.data, 'GET $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Fetches the chronological status history for [id].
  Future<List<StatusChangelog>> listStatusChangelogs(
    String id, {
    CancelToken? cancelToken,
  }) async {
    final encodedId = _encodeNonEmptyId(id);
    final path = '$_basePath/$encodedId/status-changelogs';
    try {
      final response = await _dio.get<dynamic>(path, cancelToken: cancelToken);
      final data = response.data;
      if (data is! List) {
        throw UnexpectedApiException(
          'Unexpected response payload from GET $path.',
        );
      }

      return data
          .map((item) => _parseChangelog(item, 'GET $path'))
          .toList(growable: false);
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Creates a new job application.
  Future<JobApplication> createApplication(
    CreateApplicationRequest payload,
  ) async {
    try {
      final response = await _dio.post<dynamic>(
        _basePath,
        data: payload.toJson(),
      );
      return _parseApplication(response.data, 'POST $_basePath');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Partially updates an existing job application.
  Future<JobApplication> updateApplication(
    String id,
    UpdateApplicationRequest payload,
  ) async {
    final encodedId = _encodeNonEmptyId(id);
    final path = '$_basePath/$encodedId';
    try {
      final response = await _dio.patch<dynamic>(path, data: payload.toJson());
      return _parseApplication(response.data, 'PATCH $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Updates only the status of a job application and records a changelog entry.
  Future<JobApplication> updateApplicationStatus(
    String id,
    UpdateApplicationStatusRequest payload,
  ) async {
    final encodedId = _encodeNonEmptyId(id);
    final path = '$_basePath/$encodedId/status';
    try {
      final response = await _dio.patch<dynamic>(path, data: payload.toJson());
      return _parseApplication(response.data, 'PATCH $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Soft-deletes a job application (`deletedAt` is set on the server).
  Future<JobApplication> softDeleteApplication(String id) async {
    final encodedId = _encodeNonEmptyId(id);
    final path = '$_basePath/$encodedId';
    try {
      final response = await _dio.delete<dynamic>(path);
      return _parseApplication(response.data, 'DELETE $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Restores a previously soft-deleted job application.
  Future<JobApplication> restoreApplication(String id) async {
    final encodedId = _encodeNonEmptyId(id);
    final path = '$_basePath/$encodedId/restore';
    try {
      final response = await _dio.post<dynamic>(path);
      return _parseApplication(response.data, 'POST $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Permanently deletes a job application and all associated records.
  Future<void> permanentDeleteApplication(String id) async {
    final encodedId = _encodeNonEmptyId(id);
    final path = '$_basePath/$encodedId/permanent';
    try {
      await _dio.delete<void>(path);
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  String _encodeNonEmptyId(String id) {
    final trimmed = id.trim();
    if (trimmed.isEmpty) {
      throw const UnexpectedApiException('Missing application ID.');
    }
    return Uri.encodeComponent(trimmed);
  }

  JobApplication _parseApplication(Object? data, String context) {
    if (data is! Map<String, dynamic>) {
      throw UnexpectedApiException(
        'Unexpected response payload from $context.',
      );
    }
    return JobApplication.fromJson(data);
  }

  StatusChangelog _parseChangelog(Object? data, String context) {
    if (data is! Map<String, dynamic>) {
      throw UnexpectedApiException(
        'Unexpected response payload from $context.',
      );
    }
    return StatusChangelog.fromJson(data);
  }
}

final applicationsRepositoryProvider = Provider<ApplicationsRepository>(
  (ref) => ApplicationsRepository(ref.watch(dioProvider)),
);

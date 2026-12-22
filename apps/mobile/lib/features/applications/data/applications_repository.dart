import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/core/network/dio_provider.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';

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
    final path = '$_basePath/${Uri.encodeComponent(id)}';
    try {
      final response = await _dio.patch<dynamic>(path, data: payload.toJson());
      return _parseApplication(response.data, 'PATCH $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Soft-deletes a job application (`deletedAt` is set on the server).
  Future<JobApplication> softDeleteApplication(String id) async {
    final path = '$_basePath/${Uri.encodeComponent(id)}';
    try {
      final response = await _dio.delete<dynamic>(path);
      return _parseApplication(response.data, 'DELETE $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Restores a previously soft-deleted job application.
  Future<JobApplication> restoreApplication(String id) async {
    final path = '$_basePath/${Uri.encodeComponent(id)}/restore';
    try {
      final response = await _dio.post<dynamic>(path);
      return _parseApplication(response.data, 'POST $path');
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  /// Permanently deletes a job application and all associated records.
  Future<void> permanentDeleteApplication(String id) async {
    final path = '$_basePath/${Uri.encodeComponent(id)}/permanent';
    try {
      await _dio.delete<void>(path);
    } on DioException catch (error) {
      throw mapDioException(error);
    }
  }

  JobApplication _parseApplication(Object? data, String context) {
    if (data is! Map<String, dynamic>) {
      throw UnexpectedApiException(
        'Unexpected response payload from $context.',
      );
    }
    return JobApplication.fromJson(data);
  }
}

final applicationsRepositoryProvider = Provider<ApplicationsRepository>(
  (ref) => ApplicationsRepository(ref.watch(dioProvider)),
);

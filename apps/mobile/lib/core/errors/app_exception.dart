import 'package:dio/dio.dart';

/// Field-level validation error returned by NestJS `HttpExceptionFilter`.
class ApiValidationDetail {
  const ApiValidationDetail({required this.field, required this.message});

  final String field;
  final String message;

  factory ApiValidationDetail.fromJson(Map<String, dynamic> json) {
    return ApiValidationDetail(
      field: (json['field'] as String?) ?? '',
      message: (json['message'] as String?) ?? '',
    );
  }
}

/// Sealed domain exception hierarchy used across repositories and UI.
sealed class AppException implements Exception {
  const AppException(this.message, {this.cause});

  final String message;
  final Object? cause;

  @override
  String toString() => '$runtimeType: $message';
}

/// Device is offline, DNS failed, or request timed out before reaching the API.
final class NetworkUnavailableException extends AppException {
  const NetworkUnavailableException([
    super.message = 'Unable to reach the server.',
    Object? cause,
  ]) : super(cause: cause);
}

/// The configured server responded, but is not a valid Job App Tracker API.
final class InvalidApiServerException extends AppException {
  const InvalidApiServerException([
    super.message = 'Configured server is not a valid Job App Tracker API.',
    Object? cause,
  ]) : super(cause: cause);
}

/// Session token is missing, invalid, or expired (HTTP 401).
final class UnauthorizedException extends AppException {
  const UnauthorizedException([
    super.message = 'Session expired.',
    Object? cause,
  ]) : super(cause: cause);
}

/// API rate limit exceeded (HTTP 429).
final class RateLimitedException extends AppException {
  const RateLimitedException([
    super.message = 'Too many attempts.',
    Object? cause,
  ]) : super(cause: cause);
}

/// Request payload rejected with field-level validation errors (HTTP 400).
final class ValidationException extends AppException {
  const ValidationException(
    super.message, {
    this.details = const [],
    super.cause,
  });

  final List<ApiValidationDetail> details;
}

/// User manually dismissed the system OAuth browser sheet.
///
/// Treated as a clean reset to idle state rather than an error banner.
final class AuthCancelledException extends AppException {
  const AuthCancelledException() : super('Sign-in was dismissed by user.');
}

/// Better Auth or Google OAuth returned an explicit error code.
final class AuthFlowException extends AppException {
  const AuthFlowException(this.code, {super.cause}) : super(code);

  final String code;
}

/// Catch-all for unexpected HTTP 4xx/5xx or malformed responses.
final class UnexpectedApiException extends AppException {
  const UnexpectedApiException(super.message, {this.statusCode, super.cause});

  final int? statusCode;
}

/// Converts a [DioException] into a typed [AppException].
AppException mapDioException(DioException error) {
  switch (error.type) {
    case DioExceptionType.connectionTimeout:
    case DioExceptionType.sendTimeout:
    case DioExceptionType.receiveTimeout:
    case DioExceptionType.transformTimeout:
    case DioExceptionType.connectionError:
      return NetworkUnavailableException(
        'Network request failed (${error.type.name}).',
        error,
      );
    case DioExceptionType.cancel:
      return UnexpectedApiException('Request cancelled.', cause: error);
    case DioExceptionType.badCertificate:
      return UnexpectedApiException('TLS certificate error.', cause: error);
    case DioExceptionType.badResponse:
      return _mapStatusResponse(error);
    case DioExceptionType.unknown:
      return NetworkUnavailableException(
        error.message ?? 'Unable to reach the server.',
        error,
      );
  }
}

AppException _mapStatusResponse(DioException error) {
  final statusCode = error.response?.statusCode;
  final data = error.response?.data;

  String? apiMessage;
  List<ApiValidationDetail> details = const [];

  if (data is Map<String, dynamic>) {
    final nestedError = data['error'];
    if (nestedError is Map<String, dynamic>) {
      apiMessage = nestedError['message'] as String?;
      final rawDetails = nestedError['details'];
      if (rawDetails is List) {
        details = rawDetails
            .whereType<Map<String, dynamic>>()
            .map(ApiValidationDetail.fromJson)
            .toList(growable: false);
      }
    } else {
      apiMessage = (data['message'] as String?) ?? (data['code'] as String?);
    }
  }

  final fallback = apiMessage ?? 'Request failed with status $statusCode';

  if (statusCode == 401) {
    return UnauthorizedException(fallback, error);
  }
  if (statusCode == 429) {
    return RateLimitedException(fallback, error);
  }
  if (statusCode == 400 && details.isNotEmpty) {
    return ValidationException(fallback, details: details, cause: error);
  }
  return UnexpectedApiException(fallback, statusCode: statusCode, cause: error);
}

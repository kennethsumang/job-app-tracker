import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/features/applications/data/applications_repository.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mocktail/mocktail.dart';

class _MockDio extends Mock implements Dio {}

void main() {
  late _MockDio dio;
  late ApplicationsRepository repository;

  final sampleAppJson = {
    'id': 'app-1',
    'userId': 'user-1',
    'companyName': 'Acme Corp',
    'positionTitle': 'Software Engineer',
    'employmentType': 'FULL_TIME',
    'workplaceType': 'REMOTE',
    'status': 'APPLIED',
    'appliedAt': '2026-12-01T10:00:00.000Z',
    'createdAt': '2026-12-01T09:00:00.000Z',
    'updatedAt': '2026-12-01T10:00:00.000Z',
    'deletedAt': null,
  };

  setUpAll(() {
    registerFallbackValue(Options());
    registerFallbackValue(CancelToken());
  });

  setUp(() {
    dio = _MockDio();
    repository = ApplicationsRepository(dio);
  });

  group('ApplicationsRepository.listApplications', () {
    test('calls /api/applications with normalized filter params', () async {
      Map<String, dynamic>? capturedQuery;
      Options? capturedOptions;

      when(
        () => dio.get<dynamic>(
          '/api/applications',
          queryParameters: any(named: 'queryParameters'),
          options: any(named: 'options'),
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer((invocation) async {
        capturedQuery =
            invocation.namedArguments[#queryParameters] as Map<String, dynamic>;
        capturedOptions = invocation.namedArguments[#options] as Options;
        return Response<dynamic>(
          requestOptions: RequestOptions(path: '/api/applications'),
          statusCode: 200,
          data: {
            'data': [sampleAppJson],
            'count': 1,
          },
        );
      });

      final page = await repository.listApplications(
        filters: const ApplicationFilters(
          search: '  Acme  ',
          statuses: [ApplicationStatus.applied, ApplicationStatus.interview],
          showDeleted: true,
        ),
        page: 2,
        limit: 20,
      );

      expect(page.count, 1);
      expect(page.data.single.id, 'app-1');
      expect(page.data.single.status, ApplicationStatus.applied);
      expect(page.data.single.employmentType, EmploymentType.fullTime);
      expect(capturedOptions?.listFormat, ListFormat.multi);
      expect(capturedQuery, {
        'page': 2,
        'limit': 20,
        'search': 'Acme',
        'statuses': ['APPLIED', 'INTERVIEW'],
        'showDeleted': true,
      });
    });

    test(
      'maps DioException connectionError to NetworkUnavailableException',
      () async {
        when(
          () => dio.get<dynamic>(
            '/api/applications',
            queryParameters: any(named: 'queryParameters'),
            options: any(named: 'options'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenThrow(
          DioException(
            requestOptions: RequestOptions(path: '/api/applications'),
            type: DioExceptionType.connectionError,
          ),
        );

        expect(
          () => repository.listApplications(),
          throwsA(isA<NetworkUnavailableException>()),
        );
      },
    );
  });

  group('ApplicationsRepository mutations', () {
    test(
      'URL-encodes application id for patch/delete/restore/permanent',
      () async {
        when(
          () => dio.patch<dynamic>(
            '/api/applications/id%2Fwith%20space',
            data: any(named: 'data'),
          ),
        ).thenAnswer(
          (_) async => Response<dynamic>(
            requestOptions: RequestOptions(path: '/api/applications/id'),
            statusCode: 200,
            data: sampleAppJson,
          ),
        );

        when(() => dio.delete<dynamic>('/api/applications/id%2Fwith%20space'))
            .thenAnswer(
              (_) async => Response<dynamic>(
                requestOptions: RequestOptions(path: '/api/applications/id'),
                statusCode: 200,
                data: sampleAppJson,
              ),
            );

        when(
          () =>
              dio.post<dynamic>('/api/applications/id%2Fwith%20space/restore'),
        ).thenAnswer(
          (_) async => Response<dynamic>(
            requestOptions: RequestOptions(
              path: '/api/applications/id/restore',
            ),
            statusCode: 200,
            data: sampleAppJson,
          ),
        );

        when(
          () =>
              dio.delete<void>('/api/applications/id%2Fwith%20space/permanent'),
        ).thenAnswer(
          (_) async => Response<void>(
            requestOptions: RequestOptions(
              path: '/api/applications/id/permanent',
            ),
            statusCode: 204,
          ),
        );

        await repository.updateApplication(
          'id/with space',
          const UpdateApplicationRequest(companyName: 'New Co'),
        );
        await repository.softDeleteApplication('id/with space');
        await repository.restoreApplication('id/with space');
        await repository.permanentDeleteApplication('id/with space');

        verify(
          () => dio.patch<dynamic>(
            '/api/applications/id%2Fwith%20space',
            data: {'companyName': 'New Co'},
          ),
        ).called(1);
        verify(() => dio.delete<dynamic>('/api/applications/id%2Fwith%20space'))
            .called(1);
        verify(
          () =>
              dio.post<dynamic>('/api/applications/id%2Fwith%20space/restore'),
        ).called(1);
        verify(
          () =>
              dio.delete<void>('/api/applications/id%2Fwith%20space/permanent'),
        ).called(1);
      },
    );
  });
}

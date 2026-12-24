import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/core/errors/app_exception.dart';
import 'package:mobile/features/interviews/data/interviews_repository.dart';
import 'package:mobile/features/interviews/data/models/interview_enums.dart';
import 'package:mobile/features/interviews/data/models/job_application_interview.dart';
import 'package:mocktail/mocktail.dart';

class _MockDio extends Mock implements Dio {}

Map<String, dynamic> _sampleInterviewJson({
  String id = 'int-1',
  String applicationId = 'app-1',
  String type = 'TECHNICAL',
}) {
  return {
    'id': id,
    'applicationId': applicationId,
    'type': type,
    'scheduledAt': '2026-10-30T14:00:00.000Z',
    'timezone': 'America/New_York',
    'location': 'Google Meet',
    'notes': 'Bring laptop',
    'createdAt': '2026-10-20T08:00:00.000Z',
    'updatedAt': '2026-10-20T08:00:00.000Z',
  };
}

void main() {
  late _MockDio mockDio;
  late InterviewsRepository repo;

  setUp(() {
    mockDio = _MockDio();
    repo = InterviewsRepository(mockDio);
  });

  group('InterviewsRepository', () {
    test(
      'listApplicationInterviews parses interview list and encodes id',
      () async {
        when(
          () => mockDio.get<dynamic>(
            '/api/applications/app%201/interviews',
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer(
          (_) async => Response<dynamic>(
            requestOptions: RequestOptions(
              path: '/api/applications/app%201/interviews',
            ),
            data: [_sampleInterviewJson(applicationId: 'app 1')],
            statusCode: 200,
          ),
        );

        final result = await repo.listApplicationInterviews('app 1');

        expect(result, hasLength(1));
        expect(result.first.id, 'int-1');
        expect(result.first.type, InterviewType.technical);
        expect(result.first.timezone, 'America/New_York');
        expect(result.first.location, 'Google Meet');
      },
    );

    test(
      'createInterview serializes payload including FINAL enum value',
      () async {
        when(
          () => mockDio.post<dynamic>(
            '/api/applications/app-1/interviews',
            data: any(named: 'data'),
          ),
        ).thenAnswer(
          (_) async => Response<dynamic>(
            requestOptions: RequestOptions(
              path: '/api/applications/app-1/interviews',
            ),
            data: _sampleInterviewJson(type: 'FINAL'),
            statusCode: 201,
          ),
        );

        final created = await repo.createInterview(
          'app-1',
          const CreateInterviewRequest(
            type: InterviewType.finalRound,
            scheduledAt: '2026-10-30T14:00:00.000Z',
            timezone: 'America/New_York',
            location: 'Google Meet',
          ),
        );

        expect(created.type, InterviewType.finalRound);
        final captured =
            verify(
                  () => mockDio.post<dynamic>(
                    '/api/applications/app-1/interviews',
                    data: captureAny(named: 'data'),
                  ),
                ).captured.single
                as Map<String, dynamic>;
        expect(captured['type'], 'FINAL');
        expect(captured['timezone'], 'America/New_York');
        expect(captured.containsKey('notes'), isFalse);
      },
    );

    test('updateInterview patches interview endpoint', () async {
      when(
        () => mockDio.patch<dynamic>(
          '/api/applications/app-1/interviews/int-1',
          data: any(named: 'data'),
        ),
      ).thenAnswer(
        (_) async => Response<dynamic>(
          requestOptions: RequestOptions(
            path: '/api/applications/app-1/interviews/int-1',
          ),
          data: _sampleInterviewJson(type: 'HR'),
          statusCode: 200,
        ),
      );

      final updated = await repo.updateInterview(
        'app-1',
        'int-1',
        const UpdateInterviewRequest(type: InterviewType.hr),
      );

      expect(updated.type, InterviewType.hr);
    });

    test('deleteInterview handles 204 No Content and encodes ids', () async {
      when(
        () =>
            mockDio.delete<void>('/api/applications/app-1/interviews/int%2F2'),
      ).thenAnswer(
        (_) async => Response<void>(
          requestOptions: RequestOptions(
            path: '/api/applications/app-1/interviews/int%2F2',
          ),
          statusCode: 204,
        ),
      );

      await repo.deleteInterview('app-1', 'int/2');

      verify(
        () =>
            mockDio.delete<void>('/api/applications/app-1/interviews/int%2F2'),
      ).called(1);
    });

    test('maps Dio connectionError to NetworkUnavailableException', () async {
      when(
        () => mockDio.get<dynamic>(
          '/api/applications/app-1/interviews',
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenThrow(
        DioException(
          requestOptions: RequestOptions(
            path: '/api/applications/app-1/interviews',
          ),
          type: DioExceptionType.connectionError,
        ),
      );

      await expectLater(
        repo.listApplicationInterviews('app-1'),
        throwsA(isA<NetworkUnavailableException>()),
      );
    });

    test(
      'listUpcomingInterviews sends UTC ISO from, normalized IANA timezone, and top',
      () async {
        when(
          () => mockDio.get<dynamic>(
            '/api/interviews/upcoming',
            queryParameters: any(named: 'queryParameters'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer(
          (_) async => Response<dynamic>(
            requestOptions: RequestOptions(path: '/api/interviews/upcoming'),
            data: [_sampleInterviewJson(type: 'TECHNICAL')],
            statusCode: 200,
          ),
        );

        final from = DateTime.utc(2026, 12, 22, 10, 47);
        final result = await repo.listUpcomingInterviews(
          from: from,
          timezone: 'Asia/Calcutta',
          top: 1,
        );

        expect(result, hasLength(1));
        expect(result.first.type, InterviewType.technical);

        final captured =
            verify(
                  () => mockDio.get<dynamic>(
                    '/api/interviews/upcoming',
                    queryParameters: captureAny(named: 'queryParameters'),
                    cancelToken: any(named: 'cancelToken'),
                  ),
                ).captured.single
                as Map<String, dynamic>;

        expect(captured['from'], '2026-12-22T10:47:00.000Z');
        expect(captured['timezone'], 'Asia/Kolkata');
        expect(captured['top'], 1);
      },
    );

    test('listUpcomingInterviews rejects top < 1 and malformed payloads', () async {
      await expectLater(
        repo.listUpcomingInterviews(
          from: DateTime.utc(2026, 12, 22),
          timezone: 'UTC',
          top: 0,
        ),
        throwsA(isA<ArgumentError>()),
      );

      when(
        () => mockDio.get<dynamic>(
          '/api/interviews/upcoming',
          queryParameters: any(named: 'queryParameters'),
          cancelToken: any(named: 'cancelToken'),
        ),
      ).thenAnswer(
        (_) async => Response<dynamic>(
          requestOptions: RequestOptions(path: '/api/interviews/upcoming'),
          data: {'unexpected': true},
          statusCode: 200,
        ),
      );

      await expectLater(
        repo.listUpcomingInterviews(
          from: DateTime.utc(2026, 12, 22),
          timezone: 'UTC',
        ),
        throwsA(isA<UnexpectedApiException>()),
      );
    });

    test(
      'listInterviewsInRange sends explicit UTC ISO timestamps and normalized timezone',
      () async {
        when(
          () => mockDio.get<dynamic>(
            '/api/interviews',
            queryParameters: any(named: 'queryParameters'),
            cancelToken: any(named: 'cancelToken'),
          ),
        ).thenAnswer(
          (_) async => Response<dynamic>(
            requestOptions: RequestOptions(path: '/api/interviews'),
            data: [_sampleInterviewJson()],
            statusCode: 200,
          ),
        );

        final result = await repo.listInterviewsInRange(
          fromUtc: DateTime.utc(2026, 11, 28, 16, 0),
          toUtc: DateTime.utc(2027, 1, 9, 15, 59, 59, 999),
          timezone: 'Asia/Calcutta',
        );

        expect(result, hasLength(1));
        final captured =
            verify(
                  () => mockDio.get<dynamic>(
                    '/api/interviews',
                    queryParameters: captureAny(named: 'queryParameters'),
                    cancelToken: any(named: 'cancelToken'),
                  ),
                ).captured.single
                as Map<String, dynamic>;
        expect(captured['from'], '2026-11-28T16:00:00.000Z');
        expect(captured['to'], '2027-01-09T15:59:59.999Z');
        expect(captured['timezone'], 'Asia/Kolkata');
      },
    );

    test('listInterviewsInRange rejects toUtc before fromUtc', () async {
      await expectLater(
        repo.listInterviewsInRange(
          fromUtc: DateTime.utc(2026, 12, 2),
          toUtc: DateTime.utc(2026, 12, 1),
          timezone: 'UTC',
        ),
        throwsA(isA<ArgumentError>()),
      );
    });
  });
}

import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/features/applications/data/models/application_enums.dart';
import 'package:mobile/features/applications/data/models/job_application.dart';
import 'package:mobile/features/applications/data/validators/application_form_validator.dart';

void main() {
  group('ApplicationStatus.parseQueryParam', () {
    test('parses case-insensitive statuses and drops unknown/duplicates', () {
      final parsed = ApplicationStatus.parseQueryParam(
        ' applied ,INTERVIEW, BOGUS,applied,final_interview , ',
      );

      expect(parsed, [
        ApplicationStatus.applied,
        ApplicationStatus.interview,
        ApplicationStatus.finalInterview,
      ]);
    });

    test('returns empty list for empty or invalid input', () {
      expect(ApplicationStatus.parseQueryParam(''), isEmpty);
      expect(ApplicationStatus.parseQueryParam('INVALID,FOO'), isEmpty);
    });
  });

  group('ApplicationFilters', () {
    test('computes deterministic cacheKey regardless of status order', () {
      const a = ApplicationFilters(
        search: '  Acme  ',
        statuses: [ApplicationStatus.interview, ApplicationStatus.applied],
      );
      const b = ApplicationFilters(
        search: 'Acme',
        statuses: [ApplicationStatus.applied, ApplicationStatus.interview],
      );

      expect(a.cacheKey, b.cacheKey);
      expect(a.normalizedSearch, 'Acme');
      expect(a.activeDrawerFilterCount, 1);
      expect(a.hasAnyFilter, isTrue);
    });

    test('caps normalizedSearch at kMaxSearchLength', () {
      final longQuery = 'a' * (kMaxSearchLength + 50);
      final filters = ApplicationFilters(search: longQuery);
      expect(filters.normalizedSearch?.length, kMaxSearchLength);
    });
  });

  group('ApplicationFormValidator', () {
    test('requires non-empty trimmed companyName and positionTitle', () {
      final errors = ApplicationFormValidator.validateBasics(
        const ApplicationFormInput(companyName: '   ', positionTitle: ''),
      );

      expect(
        errors['companyName'],
        ApplicationFormFieldError.companyNameRequired,
      );
      expect(
        errors['positionTitle'],
        ApplicationFormFieldError.positionTitleRequired,
      );
    });

    test('accepts http/https URLs and rejects unsafe schemes', () {
      expect(
        ApplicationFormValidator.isValidHttpUrl('https://acme.example.com'),
        isTrue,
      );
      expect(
        ApplicationFormValidator.isValidHttpUrl('http://localhost:3000/job'),
        isTrue,
      );
      expect(
        ApplicationFormValidator.isValidHttpUrl('javascript:alert(1)'),
        isFalse,
      );
      expect(
        ApplicationFormValidator.isValidHttpUrl('file:///etc/passwd'),
        isFalse,
      );
      expect(
        ApplicationFormValidator.isValidHttpUrl('data:text/html,<script>'),
        isFalse,
      );
      expect(ApplicationFormValidator.isValidHttpUrl('acme.com'), isFalse);
    });

    test('validates salary decimal bounds and min <= max range', () {
      final badFormat = ApplicationFormValidator.validateDetails(
        const ApplicationFormInput(
          companyName: 'Acme',
          positionTitle: 'Eng',
          salaryMin: '12.555',
          salaryMax: '-5',
        ),
      );
      expect(
        badFormat['salaryMin'],
        ApplicationFormFieldError.salaryTooManyDecimals,
      );
      expect(badFormat['salaryMax'], ApplicationFormFieldError.salaryNegative);

      final nonNumeric = ApplicationFormValidator.validateDetails(
        const ApplicationFormInput(
          companyName: 'Acme',
          positionTitle: 'Eng',
          salaryMin: 'abc',
        ),
      );
      expect(
        nonNumeric['salaryMin'],
        ApplicationFormFieldError.salaryInvalidNumber,
      );

      final overflow = ApplicationFormValidator.validateDetails(
        const ApplicationFormInput(
          companyName: 'Acme',
          positionTitle: 'Eng',
          salaryMax: '99999999999',
        ),
      );
      expect(overflow['salaryMax'], ApplicationFormFieldError.salaryExceedsMax);

      final badRange = ApplicationFormValidator.validateDetails(
        const ApplicationFormInput(
          companyName: 'Acme',
          positionTitle: 'Eng',
          salaryMin: '120000',
          salaryMax: '80000',
        ),
      );
      expect(
        badRange['salaryMax'],
        ApplicationFormFieldError.salaryRangeInvalid,
      );

      final valid = ApplicationFormValidator.validateDetails(
        const ApplicationFormInput(
          companyName: 'Acme',
          positionTitle: 'Eng',
          website: 'https://acme.example.com',
          salaryMin: '22.50',
          salaryMax: '35.75',
        ),
      );
      expect(valid, isEmpty);
    });
  });
}

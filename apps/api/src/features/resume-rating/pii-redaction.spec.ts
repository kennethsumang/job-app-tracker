import { redactResumePii } from './pii-redaction';

describe('redactResumePii', () => {
  it('redacts email addresses and mailto links', () => {
    const input = 'Contact: jane.doe+work@example.co.uk or mailto:jane@example.com for details.';
    expect(redactResumePii(input)).toBe('Contact: [REDACTED_EMAIL] or [REDACTED_EMAIL] for details.');
  });

  it('redacts international, local, and tel: phone numbers', () => {
    const input = [
      'US: +1 (555) 123-4567',
      'UK: +44 20 7946 0958',
      'Dotted: 555.234.5678',
      'Compact: +6591234567',
      'Tel link: tel:+15551234567',
      'Phone: 555-0100',
    ].join('\n');

    expect(redactResumePii(input)).toBe(
      [
        'US: [REDACTED_PHONE]',
        'UK: [REDACTED_PHONE]',
        'Dotted: [REDACTED_PHONE]',
        'Compact: [REDACTED_PHONE]',
        'Tel link: [REDACTED_PHONE]',
        'Phone: [REDACTED_PHONE]',
      ].join('\n'),
    );
  });

  it('redacts URLs and bare LinkedIn/GitHub profile links', () => {
    const input =
      'Links: https://janedoe.dev/portfolio, www.example.com/cv, linkedin.com/in/jane-doe, github.com/janedoe.';
    expect(redactResumePii(input)).toBe('Links: [REDACTED_URL], [REDACTED_URL], [REDACTED_URL], [REDACTED_URL].');
  });

  it('redacts SSNs and labeled street addresses', () => {
    const input = 'SSN: 123-45-6789\nAddress: 742 Evergreen Terrace, Springfield, IL 62704\nSummary: Backend engineer.';
    expect(redactResumePii(input)).toBe('SSN: [REDACTED_ID]\nAddress: [REDACTED_ADDRESS]\nSummary: Backend engineer.');
  });

  it('preserves dates, year ranges, salaries, and resume metrics', () => {
    const input =
      'Senior Engineer (2020-2024)\nStarted 2020-01-15, promoted 06-15-2022.\nScaled from 100-2000 RPS with 99.99% uptime and $120,000 savings (v2.1.4).';
    expect(redactResumePii(input)).toBe(input);
  });
});

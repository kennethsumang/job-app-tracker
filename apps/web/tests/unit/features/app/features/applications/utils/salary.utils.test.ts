import type { TFunction } from 'i18next'
import {
  convertSalary,
  formatNormalizedSalaryRange,
  formatSalaryAmount,
  formatSalaryRange,
} from '@/features/app/features/applications/utils/salary.utils'

const translations: Record<string, string> = {
  'detail.salaryRange': '{{currency}} {{min}} – {{max}}',
  'detail.salaryFrom': '{{currency}} {{min}}+',
  'detail.salaryUpTo': '{{currency}} up to {{max}}',
  'detail.salaryNormalized': '≈ {{range}}',
  'salaryPeriodsShort.HOURLY': '/ hr',
  'salaryPeriodsShort.DAILY': '/ day',
  'salaryPeriodsShort.MONTHLY': '/ mo',
  'salaryPeriodsShort.ANNUAL': '/ yr',
}

const mockT = ((key: string, params?: Record<string, string>) => {
  let template = translations[key] ?? key
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      template = template.replaceAll(`{{${k}}}`, v)
    }
  }
  return template
}) as unknown as TFunction<'applications'>

describe('salary.utils', () => {
  describe('convertSalary', () => {
    it('returns the same amount when periods match', () => {
      expect(convertSalary(50000, 'MONTHLY', 'MONTHLY')).toBe(50000)
    })

    it('converts hourly to annual using 2,080 hours/year', () => {
      expect(convertSalary(50, 'HOURLY', 'ANNUAL')).toBe(104000)
    })

    it('converts daily to annual using 260 days/year', () => {
      expect(convertSalary(400, 'DAILY', 'ANNUAL')).toBe(104000)
    })

    it('converts monthly to annual using 12 months/year', () => {
      expect(convertSalary(80000, 'MONTHLY', 'ANNUAL')).toBe(960000)
    })

    it('converts annual to monthly', () => {
      expect(convertSalary(120000, 'ANNUAL', 'MONTHLY')).toBe(10000)
    })
  })

  describe('formatSalaryAmount', () => {
    it('formats whole numbers below 1000 without decimals', () => {
      expect(formatSalaryAmount(25)).toBe('25')
    })

    it('preserves 2 decimals for non-integer amounts below 1000', () => {
      expect(formatSalaryAmount(22.5)).toBe('22.50')
      expect(formatSalaryAmount(22.75)).toBe('22.75')
    })

    it('formats thousands in k notation', () => {
      expect(formatSalaryAmount(80000)).toBe('80k')
      expect(formatSalaryAmount(80500)).toBe('80.5k')
    })

    it('formats millions in M notation', () => {
      expect(formatSalaryAmount(1000000)).toBe('1M')
      expect(formatSalaryAmount(1440000)).toBe('1.44M')
    })
  })

  describe('formatSalaryRange', () => {
    it('includes the period suffix when salaryPeriod is set', () => {
      expect(
        formatSalaryRange(
          {
            salaryMin: 22.5,
            salaryMax: 35,
            salaryCurrency: 'USD',
            salaryPeriod: 'HOURLY',
          },
          mockT,
        ),
      ).toBe('USD 22.50 – 35 / hr')
    })

    it('omits the period suffix when salaryPeriod is null', () => {
      expect(
        formatSalaryRange(
          {
            salaryMin: 80000,
            salaryMax: 120000,
            salaryCurrency: 'USD',
            salaryPeriod: null,
          },
          mockT,
        ),
      ).toBe('USD 80k – 120k')
    })
  })

  describe('formatNormalizedSalaryRange', () => {
    it('returns null when salaryPeriod matches preferredPeriod', () => {
      expect(
        formatNormalizedSalaryRange(
          {
            salaryMin: 80000,
            salaryMax: 120000,
            salaryCurrency: 'PHP',
            salaryPeriod: 'MONTHLY',
          },
          'MONTHLY',
          mockT,
        ),
      ).toBeNull()
    })

    it('returns null when salaryPeriod is null', () => {
      expect(
        formatNormalizedSalaryRange(
          {
            salaryMin: 80000,
            salaryMax: 120000,
            salaryCurrency: 'PHP',
            salaryPeriod: null,
          },
          'MONTHLY',
          mockT,
        ),
      ).toBeNull()
    })

    it('returns an approximate converted range when periods differ', () => {
      expect(
        formatNormalizedSalaryRange(
          {
            salaryMin: 80000,
            salaryMax: 120000,
            salaryCurrency: 'PHP',
            salaryPeriod: 'MONTHLY',
          },
          'ANNUAL',
          mockT,
        ),
      ).toBe('≈ PHP 960k – 1.44M / yr')
    })
  })
})

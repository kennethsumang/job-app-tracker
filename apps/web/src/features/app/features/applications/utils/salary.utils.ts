import type { TFunction } from 'i18next'
import type {
  JobApplication,
  SalaryPeriod,
} from '../services/applications.service'

/**
 * Standard multipliers used to normalize any salary period to an annual basis.
 *
 * Assumptions:
 * - HOURLY: 40 hours/week × 52 weeks = 2,080 hours/year
 * - DAILY:  5 days/week × 52 weeks   = 260 days/year
 * - MONTHLY: 12 months/year (base pay only)
 * - ANNUAL: 1 year/year
 */
export const SALARY_PERIOD_ANNUAL_MULTIPLIERS: Record<SalaryPeriod, number> = {
  HOURLY: 2080,
  DAILY: 260,
  MONTHLY: 12,
  ANNUAL: 1,
}

/**
 * Converts a salary amount from one period to another via an annual basis.
 */
export function convertSalary(
  amount: number,
  from: SalaryPeriod,
  to: SalaryPeriod,
): number {
  if (from === to) return amount
  const annual = amount * SALARY_PERIOD_ANNUAL_MULTIPLIERS[from]
  return annual / SALARY_PERIOD_ANNUAL_MULTIPLIERS[to]
}

/**
 * Formats a salary amount compactly (`k` / `M` notation for large numbers, up
 * to 2 decimals for sub-1,000 rates such as hourly wages).
 */
export function formatSalaryAmount(value: number): string {
  if (value < 1000) {
    return Number.isInteger(value) ? value.toFixed(0) : value.toFixed(2)
  }

  if (value >= 1_000_000) {
    const millions = value / 1_000_000
    const formatted =
      millions % 1 === 0
        ? millions.toFixed(0)
        : Number(millions.toFixed(2)).toString()
    return `${formatted}M`
  }

  const thousands = value / 1000
  return `${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}k`
}

function buildRangeString(
  currency: string,
  min: string | null,
  max: string | null,
  periodSuffix: string,
  t: TFunction<'applications'>,
): string | null {
  if (!min && !max) return null

  const base =
    min && max
      ? t('detail.salaryRange', { currency, min, max })
      : min
        ? t('detail.salaryFrom', { currency, min })
        : t('detail.salaryUpTo', { currency, max: max ?? '' })

  const collapsed = base.replace(/\s{2,}/g, ' ').trim()
  return periodSuffix ? `${collapsed} ${periodSuffix}` : collapsed
}

/**
 * Formats the posted salary range of an application, including its period
 * suffix when `salaryPeriod` is set.
 */
export function formatSalaryRange(
  application: Pick<
    JobApplication,
    'salaryMin' | 'salaryMax' | 'salaryCurrency' | 'salaryPeriod'
  >,
  t: TFunction<'applications'>,
): string | null {
  const currency = (application.salaryCurrency ?? '').trim()
  const min =
    application.salaryMin != null
      ? formatSalaryAmount(application.salaryMin)
      : null
  const max =
    application.salaryMax != null
      ? formatSalaryAmount(application.salaryMax)
      : null

  const suffix = application.salaryPeriod
    ? t(`salaryPeriodsShort.${application.salaryPeriod}`)
    : ''

  return buildRangeString(currency, min, max, suffix, t)
}

/**
 * Formats an approximate salary range converted to the user's preferred period.
 *
 * Returns `null` when the application has no salary, has no posted period, or
 * already matches `preferredPeriod`.
 */
export function formatNormalizedSalaryRange(
  application: Pick<
    JobApplication,
    'salaryMin' | 'salaryMax' | 'salaryCurrency' | 'salaryPeriod'
  >,
  preferredPeriod: SalaryPeriod,
  t: TFunction<'applications'>,
): string | null {
  if (
    !application.salaryPeriod ||
    application.salaryPeriod === preferredPeriod
  ) {
    return null
  }

  const currency = (application.salaryCurrency ?? '').trim()
  const min =
    application.salaryMin != null
      ? formatSalaryAmount(
          convertSalary(
            application.salaryMin,
            application.salaryPeriod,
            preferredPeriod,
          ),
        )
      : null
  const max =
    application.salaryMax != null
      ? formatSalaryAmount(
          convertSalary(
            application.salaryMax,
            application.salaryPeriod,
            preferredPeriod,
          ),
        )
      : null

  const suffix = t(`salaryPeriodsShort.${preferredPeriod}`)
  const range = buildRangeString(currency, min, max, suffix, t)
  return range ? t('detail.salaryNormalized', { range }) : null
}

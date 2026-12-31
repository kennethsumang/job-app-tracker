import type { SalaryPeriod } from '@/features/app/features/applications/services/applications.service'

/** Settings returned by the API (`GET /settings`, `PATCH /settings`). */
export interface UserSettings {
  language: string
  defaultCurrency: string
  defaultSalaryPeriod: SalaryPeriod
  emailNotifications: boolean
}

/** Fields accepted by `PATCH /settings`. */
export interface UpdateUserSettingsPayload {
  language?: string
  defaultCurrency?: string
  defaultSalaryPeriod?: SalaryPeriod
  emailNotifications?: boolean
}

export const SALARY_PERIOD_OPTIONS: SalaryPeriod[] = [
  'HOURLY',
  'DAILY',
  'MONTHLY',
  'ANNUAL',
]

// Only currencies that exist in the API's Currency enum.
export const COMMON_CURRENCIES: string[] = [
  'AUD',
  'BRL',
  'CAD',
  'CHF',
  'CNY',
  'DKK',
  'EUR',
  'GBP',
  'HKD',
  'INR',
  'JPY',
  'KRW',
  'MXN',
  'NOK',
  'NZD',
  'PHP',
  'SEK',
  'SGD',
  'USD',
  'ZAR',
]

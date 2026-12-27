import enApplicantProfile from '@/features/app/features/applicant-profile/locales/en/applicantProfile.json'
import esApplicantProfile from '@/features/app/features/applicant-profile/locales/es/applicantProfile.json'
import filApplicantProfile from '@/features/app/features/applicant-profile/locales/fil/applicantProfile.json'
import jaApplicantProfile from '@/features/app/features/applicant-profile/locales/ja/applicantProfile.json'
import koApplicantProfile from '@/features/app/features/applicant-profile/locales/ko/applicantProfile.json'
import enApplications from '@/features/app/features/applications/locales/en/applications.json'
import esApplications from '@/features/app/features/applications/locales/es/applications.json'
import filApplications from '@/features/app/features/applications/locales/fil/applications.json'
import jaApplications from '@/features/app/features/applications/locales/ja/applications.json'
import koApplications from '@/features/app/features/applications/locales/ko/applications.json'
import enCalendar from '@/features/app/features/calendar/locales/en/calendar.json'
import esCalendar from '@/features/app/features/calendar/locales/es/calendar.json'
import filCalendar from '@/features/app/features/calendar/locales/fil/calendar.json'
import jaCalendar from '@/features/app/features/calendar/locales/ja/calendar.json'
import koCalendar from '@/features/app/features/calendar/locales/ko/calendar.json'
import enDashboard from '@/features/app/features/dashboard/locales/en/dashboard.json'
import esDashboard from '@/features/app/features/dashboard/locales/es/dashboard.json'
import filDashboard from '@/features/app/features/dashboard/locales/fil/dashboard.json'
import jaDashboard from '@/features/app/features/dashboard/locales/ja/dashboard.json'
import koDashboard from '@/features/app/features/dashboard/locales/ko/dashboard.json'
import enResume from '@/features/app/features/resume/locales/en/resume.json'
import esResume from '@/features/app/features/resume/locales/es/resume.json'
import filResume from '@/features/app/features/resume/locales/fil/resume.json'
import jaResume from '@/features/app/features/resume/locales/ja/resume.json'
import koResume from '@/features/app/features/resume/locales/ko/resume.json'
import enSettings from '@/features/app/features/settings/locales/en/settings.json'
import esSettings from '@/features/app/features/settings/locales/es/settings.json'
import filSettings from '@/features/app/features/settings/locales/fil/settings.json'
import jaSettings from '@/features/app/features/settings/locales/ja/settings.json'
import koSettings from '@/features/app/features/settings/locales/ko/settings.json'
import enAuth from '@/features/auth/locales/en/auth.json'
import esAuth from '@/features/auth/locales/es/auth.json'
import filAuth from '@/features/auth/locales/fil/auth.json'
import jaAuth from '@/features/auth/locales/ja/auth.json'
import koAuth from '@/features/auth/locales/ko/auth.json'

import enCommon from './locales/en/common.json'
import esCommon from './locales/es/common.json'
import filCommon from './locales/fil/common.json'
import jaCommon from './locales/ja/common.json'
import koCommon from './locales/ko/common.json'

/**
 * Bundled translation resources.
 *
 * Every feature owns its translations under
 * `src/features/<feature>/locales/<language>/<namespace>.json`.
 * Register the namespace here (and in `config.ts`) so it is bundled, typed,
 * and available on the first render.
 */
export const resources = {
  en: {
    dashboard: enDashboard,
    calendar: enCalendar,
    applications: enApplications,
    applicantProfile: enApplicantProfile,
    resume: enResume,
    settings: enSettings,
    auth: enAuth,
    common: enCommon,
  },
  es: {
    dashboard: esDashboard,
    calendar: esCalendar,
    applications: esApplications,
    applicantProfile: esApplicantProfile,
    resume: esResume,
    settings: esSettings,
    auth: esAuth,
    common: esCommon,
  },
  fil: {
    dashboard: filDashboard,
    calendar: filCalendar,
    applications: filApplications,
    applicantProfile: filApplicantProfile,
    resume: filResume,
    settings: filSettings,
    auth: filAuth,
    common: filCommon,
  },
  ja: {
    dashboard: jaDashboard,
    calendar: jaCalendar,
    applications: jaApplications,
    applicantProfile: jaApplicantProfile,
    resume: jaResume,
    settings: jaSettings,
    auth: jaAuth,
    common: jaCommon,
  },
  ko: {
    dashboard: koDashboard,
    calendar: koCalendar,
    applications: koApplications,
    applicantProfile: koApplicantProfile,
    resume: koResume,
    settings: koSettings,
    auth: koAuth,
    common: koCommon,
  },
} as const

/**
 * Shape of the English resources. Used to augment i18next's `t()` typing, so
 * a missing or misspelled key becomes a compile-time error.
 */
export type TranslationResources = (typeof resources)['en']

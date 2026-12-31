import type { RouteObject } from 'react-router'
import { APP_HOME_PATH } from '@/shared/config/routes'

const profileSegment = 'profile'

/** Route paths for the applicant profile feature. */
export const applicantProfilePaths = {
  profile: `${APP_HOME_PATH}/${profileSegment}`,
} as const

/** Lazy route definitions for the applicant profile feature. */
export const applicantProfileRoutes: RouteObject[] = [
  {
    path: profileSegment,
    lazy: async () => {
      const { ApplicantProfilePage } = await import(
        './pages/ApplicantProfilePage'
      )
      return { Component: ApplicantProfilePage }
    },
  },
]

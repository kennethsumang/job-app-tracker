import type { RouteObject } from 'react-router'
import { APP_HOME_PATH } from '@/shared/config/routes'

const resumeSegment = 'resume'

/** Route paths for the resume feature. */
export const resumePaths = {
  root: `${APP_HOME_PATH}/${resumeSegment}`,
} as const

/** Lazy route definitions for the resume feature. */
export const resumeRoutes: RouteObject[] = [
  {
    path: resumeSegment,
    lazy: async () => {
      const { ResumePage } = await import('./pages/ResumePage')
      return { Component: ResumePage }
    },
  },
]

import type { RouteObject } from 'react-router'

/** Public auth route paths. */
export const authPaths = {
  login: '/',
} as const

/** Lazy route definition for Google Sign-in. */
export const authRoutes: RouteObject[] = [
  {
    path: authPaths.login,
    lazy: async () => {
      const { LoginPage } = await import('./pages/LoginPage')
      return { Component: LoginPage }
    },
  },
]

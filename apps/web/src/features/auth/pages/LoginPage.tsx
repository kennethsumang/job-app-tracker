import DnsOutlinedIcon from '@mui/icons-material/DnsOutlined'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import Alert from '@mui/material/Alert'
import Badge from '@mui/material/Badge'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { humaniseError } from '@/lib/auth-errors'
import { APP_HOME_PATH } from '@/shared/config/routes'
import { ApiServerDialog } from '../components/ApiServerDialog'
import { AuthShell } from '../components/AuthShell'
import { ErrorBanner } from '../components/ErrorBanner'
import { useApiServer } from '../hooks/use-api-server'
import { useGoogleSignIn } from '../hooks/use-auth'
import { useAuthStore } from '../store/auth.store'

/** Inline official multi-color Google "G" brand mark. */
function GoogleIcon() {
  return (
    <Box
      component="svg"
      aria-hidden="true"
      viewBox="0 0 24 24"
      sx={{ width: 20, height: 20, flexShrink: 0 }}
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 0 0 0 10.76l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </Box>
  )
}

/**
 * Resolves a safe same-origin redirect path from router state, preventing open
 * redirects such as `//evil.com`.
 */
function resolveSafeRedirectPath(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from
  if (
    typeof from === 'string' &&
    from.startsWith('/') &&
    !from.startsWith('//')
  ) {
    return from
  }
  return APP_HOME_PATH
}

/**
 * Google Sign-in screen.
 *
 * Initiates Better Auth's Google OAuth 2.0 flow and redirects back to the
 * originally requested app route once authenticated.
 */
export function LoginPage() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const googleSignIn = useGoogleSignIn()
  const { customApiServerUrl, saveApiServer, resetApiServer } = useApiServer()
  const isLoading = googleSignIn.isPending

  const [submitError, setSubmitError] = useState<string | null>(null)
  const [serverDialogOpen, setServerDialogOpen] = useState(false)
  const [serverDialogKey, setServerDialogKey] = useState(0)

  const queryError = searchParams.get('error')
  const accountDeleted = searchParams.get('accountDeleted') === 'true'
  const displayedError =
    submitError ?? (queryError ? humaniseError(queryError) : null)

  // Authenticated users should not see the login screen.
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      void navigate(APP_HOME_PATH, { replace: true })
    }
  }, [isAuthenticated, isLoading, navigate])

  async function handleGoogleSignIn() {
    setSubmitError(null)
    const destination = resolveSafeRedirectPath(location.state)
    const origin = window.location.origin

    try {
      await googleSignIn.mutateAsync({
        callbackURL: `${origin}${destination}`,
        errorCallbackURL: `${origin}/`,
      })
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? humaniseError(error.message)
          : t('login.error'),
      )
    }
  }

  function handleOpenServerDialog() {
    setServerDialogKey((prev) => prev + 1)
    setServerDialogOpen(true)
  }

  function handleSaveApiServer(url: string) {
    setSubmitError(null)
    saveApiServer(url)
  }

  function handleResetApiServer() {
    setSubmitError(null)
    resetApiServer()
  }

  return (
    <AuthShell
      subtitle={t('login.subtitle')}
      topRightAction={
        <Tooltip title={t('apiServer.openButton')}>
          <span>
            <IconButton
              type="button"
              onClick={handleOpenServerDialog}
              disabled={isLoading}
              aria-label={t('apiServer.openButton')}
              aria-haspopup="dialog"
              sx={{
                border: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper',
              }}
            >
              <Badge
                color="primary"
                variant="dot"
                invisible={!customApiServerUrl}
              >
                <SettingsOutlinedIcon fontSize="small" />
              </Badge>
            </IconButton>
          </span>
        </Tooltip>
      }
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {accountDeleted ? (
          <Alert severity="success" role="status">
            {t('login.accountDeleted')}
          </Alert>
        ) : null}

        {displayedError ? <ErrorBanner message={displayedError} /> : null}

        <Button
          type="button"
          variant="outlined"
          color="inherit"
          size="large"
          fullWidth
          disabled={isLoading}
          aria-busy={isLoading}
          onClick={handleGoogleSignIn}
          startIcon={
            isLoading ? (
              <CircularProgress
                size={20}
                color="inherit"
                aria-label={t('login.submitting')}
              />
            ) : (
              <GoogleIcon />
            )
          }
          sx={{
            py: 1.5,
            borderColor: 'divider',
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          {isLoading ? t('login.submitting') : t('login.continueWithGoogle')}
        </Button>

        <Typography variant="caption" color="text.secondary" align="center">
          {t('login.googleHint')}
        </Typography>

        {customApiServerUrl ? (
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Chip
              icon={<DnsOutlinedIcon fontSize="small" />}
              label={t('apiServer.activeServerChip', {
                url: customApiServerUrl,
              })}
              size="small"
              variant="outlined"
              onClick={isLoading ? undefined : handleOpenServerDialog}
              disabled={isLoading}
              aria-label={t('apiServer.activeServerAriaLabel', {
                url: customApiServerUrl,
              })}
              sx={{ maxWidth: '100%' }}
            />
          </Box>
        ) : null}
      </Box>

      <ApiServerDialog
        key={serverDialogKey}
        open={serverDialogOpen}
        currentUrl={customApiServerUrl}
        onClose={() => setServerDialogOpen(false)}
        onSave={handleSaveApiServer}
        onReset={handleResetApiServer}
      />
    </AuthShell>
  )
}

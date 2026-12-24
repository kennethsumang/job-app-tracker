import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  ApiServerConnectionError,
  type ApiServerUrlValidationErrorCode,
  testApiServerConnection,
  validateAndNormalizeApiServerUrl,
} from '@/lib/api-server'

/** Props for {@link ApiServerDialog}. */
interface ApiServerDialogProps {
  /** Whether the dialog is visible. */
  open: boolean
  /** Currently saved custom API server origin, or `null` when using default. */
  currentUrl: string | null
  /** Dismisses the dialog without applying changes. */
  onClose: () => void
  /** Persists a validated, normalized custom API server origin. */
  onSave: (normalizedUrl: string) => void
  /** Clears any custom override and restores the default API server. */
  onReset: () => void
}

type ConnectionTestState =
  | { status: 'idle' }
  | { status: 'testing' }
  | { status: 'success'; url: string }
  | { status: 'error'; message: string }

/**
 * Modal dialog allowing users on the Login screen to configure, test, or reset
 * the API server URL used by all web application requests.
 *
 * Mount with a `key` per opening so input and feedback state initialize cleanly
 * from `currentUrl`.
 */
export function ApiServerDialog({
  open,
  currentUrl,
  onClose,
  onSave,
  onReset,
}: Readonly<ApiServerDialogProps>) {
  const { t } = useTranslation('auth')
  const titleId = useId()
  const descriptionId = useId()
  const abortControllerRef = useRef<AbortController | null>(null)

  const [urlInput, setUrlInput] = useState(currentUrl ?? '')
  const [validationErrorCode, setValidationErrorCode] =
    useState<ApiServerUrlValidationErrorCode | null>(null)
  const [testState, setTestState] = useState<ConnectionTestState>({
    status: 'idle',
  })

  const isTesting = testState.status === 'testing'
  const canReset = currentUrl !== null || urlInput.trim().length > 0

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

  function getValidationMessage(
    code: ApiServerUrlValidationErrorCode | null,
  ): string | null {
    if (!code) return null
    return t(`apiServer.errors.${code}`)
  }

  function handleClose() {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    onClose()
  }

  function resolveTestErrorState(error: unknown): ConnectionTestState {
    if (!(error instanceof ApiServerConnectionError)) {
      return {
        status: 'error',
        message: t('apiServer.connection.unreachable'),
      }
    }
    if (error.code === 'cancelled') {
      return { status: 'idle' }
    }
    return {
      status: 'error',
      message: t(`apiServer.connection.${error.code}`),
    }
  }

  async function handleTestConnection() {
    const validation = validateAndNormalizeApiServerUrl(urlInput)
    if (!validation.valid) {
      setValidationErrorCode(validation.errorCode)
      setTestState({ status: 'idle' })
      return
    }

    setValidationErrorCode(null)
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller
    setTestState({ status: 'testing' })

    try {
      const testedOrigin = await testApiServerConnection(
        validation.normalizedUrl,
        { signal: controller.signal },
      )
      if (!controller.signal.aborted) {
        setTestState({ status: 'success', url: testedOrigin })
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setTestState(resolveTestErrorState(error))
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
      }
    }
  }

  function handleSave() {
    const validation = validateAndNormalizeApiServerUrl(urlInput)
    if (!validation.valid) {
      setValidationErrorCode(validation.errorCode)
      return
    }

    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    onSave(validation.normalizedUrl)
    onClose()
  }

  function handleReset() {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    onReset()
    onClose()
  }

  const validationErrorMessage = getValidationMessage(validationErrorCode)

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
    >
      <DialogTitle id={titleId}>{t('apiServer.dialogTitle')}</DialogTitle>
      <DialogContent>
        <Typography
          id={descriptionId}
          variant="body2"
          color="text.secondary"
          sx={{ mb: 1.5 }}
        >
          {t('apiServer.dialogDescription')}
        </Typography>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', mb: 2, wordBreak: 'break-all' }}
        >
          {currentUrl
            ? t('apiServer.currentCustom', { url: currentUrl })
            : t('apiServer.currentDefault')}
        </Typography>

        <Box
          component="form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            handleSave()
          }}
          sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
        >
          <TextField
            label={t('apiServer.urlLabel')}
            placeholder={t('apiServer.urlPlaceholder')}
            type="url"
            value={urlInput}
            onChange={(event) => {
              setUrlInput(event.target.value)
              if (validationErrorCode) setValidationErrorCode(null)
              if (testState.status !== 'idle') setTestState({ status: 'idle' })
            }}
            error={Boolean(validationErrorMessage)}
            helperText={validationErrorMessage ?? t('apiServer.urlHelper')}
            disabled={isTesting}
            fullWidth
            autoFocus
            slotProps={{
              htmlInput: {
                inputMode: 'url',
                autoComplete: 'url',
                autoCapitalize: 'none',
                autoCorrect: 'off',
                spellCheck: false,
                maxLength: 512,
                'aria-invalid': Boolean(validationErrorMessage),
              },
            }}
          />

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
              flexWrap: 'wrap',
            }}
          >
            <Button
              type="button"
              variant="outlined"
              size="small"
              onClick={() => void handleTestConnection()}
              disabled={isTesting || urlInput.trim().length === 0}
              startIcon={
                isTesting ? (
                  <CircularProgress size={14} color="inherit" />
                ) : undefined
              }
            >
              {isTesting
                ? t('apiServer.testingConnection')
                : t('apiServer.testConnection')}
            </Button>

            <Button
              type="button"
              variant="text"
              size="small"
              color="inherit"
              onClick={handleReset}
              disabled={isTesting || !canReset}
            >
              {t('apiServer.resetToDefault')}
            </Button>
          </Box>

          {testState.status === 'success' ? (
            <Alert severity="success" role="status">
              {t('apiServer.connection.success', { url: testState.url })}
            </Alert>
          ) : null}

          {testState.status === 'error' ? (
            <Alert severity="error" role="status">
              {testState.message}
            </Alert>
          ) : null}

          <DialogActions
            sx={{
              px: 0,
              pb: 0,
              pt: 1,
              gap: 1.5,
              '& > :not(style) ~ :not(style)': { ml: 0 },
            }}
          >
            <Button
              type="button"
              variant="outlined"
              fullWidth
              onClick={handleClose}
            >
              {t('apiServer.cancel')}
            </Button>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isTesting}
            >
              {t('apiServer.save')}
            </Button>
          </DialogActions>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

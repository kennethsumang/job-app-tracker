import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined'
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { authPaths } from '@/features/auth'
import { useAuthStore } from '@/features/auth/store/auth.store'
import { ApiError } from '@/lib/api.library'
import { useDeleteAllUserData } from '../hooks/use-user-settings'

/** Props for {@link SettingsDangerZoneSection}. */
interface SettingsDangerZoneSectionProps {
  /** Shows a result snackbar (message, optional error). */
  onSnackbar: (message: string, error?: boolean) => void
}

/** Account deletion with a hard-to-miss confirmation. */
export function SettingsDangerZoneSection({
  onSnackbar,
}: Readonly<SettingsDangerZoneSectionProps>) {
  const { t } = useTranslation('settings')
  const navigate = useNavigate()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const deleteAllUserDataMutation = useDeleteAllUserData()
  const clearSession = useAuthStore((s) => s.clearSession)
  const queryClient = useQueryClient()

  /** Closes the confirmation dialog and discards any typed password. */
  function resetDialog() {
    setConfirmOpen(false)
    setPassword('')
    setShowPassword(false)
    setPasswordError(null)
  }

  /** Closes the dialog unless a deletion is in flight. */
  function handleCloseConfirm() {
    if (isPending) return
    resetDialog()
  }

  /** Verifies the password server-side, deletes the account, then redirects. */
  async function handleDeleteAllUserData() {
    if (!password) {
      setPasswordError(t('dangerZone.passwordRequired'))
      return
    }

    setPasswordError(null)
    try {
      await deleteAllUserDataMutation.mutateAsync(password)
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        setPasswordError(error.message)
        return
      }
      if (error instanceof ApiError && error.status === 429) {
        // Keep the dialog open so the user can retry after the throttle window.
        setPasswordError(t('dangerZone.tooManyAttempts'))
        return
      }
      onSnackbar(t('dangerZone.deleteFailed'), true)
      resetDialog()
      return
    }

    // The server already deleted the account and cleared the session cookie;
    // only the client-side session state and cache need clearing.
    clearSession()
    queryClient.removeQueries()
    void navigate(authPaths.login)
  }

  const isPending = deleteAllUserDataMutation.isPending

  return (
    <>
      <Typography
        variant="overline"
        color="error"
        sx={{ px: 2, pt: 2, display: 'block' }}
      >
        {t('dangerZone.heading')}
      </Typography>
      <List disablePadding>
        <ListItemButton
          onClick={() => setConfirmOpen(true)}
          disabled={isPending}
        >
          <ListItemIcon>
            <DeleteForeverOutlinedIcon color="error" />
          </ListItemIcon>
          <ListItemText
            primary={t('dangerZone.deleteAllData')}
            secondary={t('dangerZone.deleteAllDataDescription')}
            slotProps={{ primary: { color: 'error' } }}
          />
        </ListItemButton>
      </List>

      <Dialog
        open={confirmOpen}
        onClose={handleCloseConfirm}
        aria-labelledby="delete-data-dialog-title"
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle id="delete-data-dialog-title">
          {t('dangerZone.deleteConfirmTitle')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('dangerZone.deleteConfirmBody')}{' '}
            <strong>{t('dangerZone.deleteConfirmWarning')}</strong>
          </DialogContentText>
          <TextField
            label={t('dangerZone.passwordLabel')}
            type={showPassword ? 'text' : 'password'}
            fullWidth
            margin="normal"
            autoComplete="current-password"
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (passwordError) setPasswordError(null)
            }}
            error={!!passwordError}
            helperText={passwordError}
            disabled={isPending}
            slotProps={{
              input: {
                endAdornment: (
                  <IconButton
                    aria-label={t('dangerZone.togglePassword')}
                    onClick={() => setShowPassword((value) => !value)}
                    edge="end"
                  >
                    {showPassword ? (
                      <VisibilityOffOutlinedIcon />
                    ) : (
                      <VisibilityOutlinedIcon />
                    )}
                  </IconButton>
                ),
              },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseConfirm} disabled={isPending}>
            {t('dangerZone.cancel')}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteAllUserData}
            disabled={isPending || !password}
          >
            {isPending
              ? t('dangerZone.deleting')
              : t('dangerZone.deleteEverything')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

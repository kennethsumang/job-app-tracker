import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/lib/api.library'
import { useDeleteAllUserData } from '../hooks/use-user-settings'

/** Props for {@link SettingsDangerZoneSection}. */
interface SettingsDangerZoneSectionProps {
  /** Shows a result snackbar (message, optional error). */
  onSnackbar: (message: string, error?: boolean) => void
}

/** Account deletion request with email-link verification. */
export function SettingsDangerZoneSection({
  onSnackbar,
}: Readonly<SettingsDangerZoneSectionProps>) {
  const { t } = useTranslation('settings')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [dialogError, setDialogError] = useState<string | null>(null)
  const deleteAllUserDataMutation = useDeleteAllUserData()

  const isPending = deleteAllUserDataMutation.isPending

  /** Closes the confirmation dialog and clears any inline error. */
  function resetDialog() {
    setConfirmOpen(false)
    setDialogError(null)
  }

  /** Closes the dialog unless a request is in flight. */
  function handleCloseConfirm() {
    if (isPending) return
    resetDialog()
  }

  /** Requests an account-deletion confirmation email from the API. */
  async function handleDeleteAllUserData() {
    setDialogError(null)
    try {
      await deleteAllUserDataMutation.mutateAsync()
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        // Keep the dialog open so the user sees the throttle warning.
        setDialogError(t('dangerZone.tooManyAttempts'))
        return
      }
      onSnackbar(t('dangerZone.deleteFailed'), true)
      resetDialog()
      return
    }

    resetDialog()
    onSnackbar(t('dangerZone.verificationEmailSent'))
  }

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
          {dialogError ? (
            <Alert severity="error" sx={{ mt: 2 }}>
              {dialogError}
            </Alert>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseConfirm} disabled={isPending}>
            {t('dangerZone.cancel')}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteAllUserData}
            disabled={isPending}
          >
            {isPending
              ? t('dangerZone.sendingConfirmation')
              : t('dangerZone.sendConfirmationEmail')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

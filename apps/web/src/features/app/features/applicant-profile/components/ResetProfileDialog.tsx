import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { useTranslation } from 'react-i18next'

interface ResetProfileDialogProps {
  open: boolean
  isPending: boolean
  errorMessage: string | null
  onClose: () => void
  onConfirm: () => void
}

/** Confirmation dialog shown before resetting the applicant profile. */
export function ResetProfileDialog({
  open,
  isPending,
  errorMessage,
  onClose,
  onConfirm,
}: Readonly<ResetProfileDialogProps>) {
  const { t } = useTranslation('applicantProfile')

  function handleClose() {
    if (isPending) return
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      aria-labelledby="reset-applicant-profile-dialog-title"
      aria-describedby="reset-applicant-profile-dialog-description"
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle id="reset-applicant-profile-dialog-title">
        {t('dangerZone.confirmTitle')}
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="reset-applicant-profile-dialog-description">
          {t('dangerZone.confirmBody')}{' '}
          <strong>{t('dangerZone.confirmWarning')}</strong>
        </DialogContentText>
        {errorMessage ? (
          <Alert severity="error" role="alert" sx={{ mt: 2 }}>
            {errorMessage}
          </Alert>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button type="button" onClick={handleClose} disabled={isPending}>
          {t('dangerZone.cancel')}
        </Button>
        <Button
          type="button"
          variant="contained"
          color="error"
          onClick={onConfirm}
          disabled={isPending}
        >
          {isPending ? t('dangerZone.resetting') : t('dangerZone.confirm')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

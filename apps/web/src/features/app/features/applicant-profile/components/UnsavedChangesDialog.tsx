import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { useTranslation } from 'react-i18next'

interface UnsavedChangesDialogProps {
  open: boolean
  onStay: () => void
  onDiscard: () => void
}

/** Confirmation dialog shown when switching tabs with unsaved edits. */
export function UnsavedChangesDialog({
  open,
  onStay,
  onDiscard,
}: Readonly<UnsavedChangesDialogProps>) {
  const { t } = useTranslation('applicantProfile')

  return (
    <Dialog
      open={open}
      onClose={onStay}
      aria-labelledby="applicant-unsaved-changes-dialog-title"
      aria-describedby="applicant-unsaved-changes-dialog-description"
      fullWidth
      maxWidth="xs"
    >
      <DialogTitle id="applicant-unsaved-changes-dialog-title">
        {t('unsavedChanges.title')}
      </DialogTitle>
      <DialogContent>
        <DialogContentText id="applicant-unsaved-changes-dialog-description">
          {t('unsavedChanges.body')}
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button type="button" onClick={onStay}>
          {t('unsavedChanges.stay')}
        </Button>
        <Button
          type="button"
          variant="contained"
          color="warning"
          onClick={onDiscard}
        >
          {t('unsavedChanges.discard')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

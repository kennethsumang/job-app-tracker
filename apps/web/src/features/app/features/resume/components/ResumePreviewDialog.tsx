import { ListExtension } from '@lexical/list'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer'
import { RichTextExtension } from '@lexical/rich-text'
import CloseIcon from '@mui/icons-material/Close'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import {
  defineExtension,
  type EditorThemeClasses,
  type SerializedEditorState,
} from 'lexical'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ApplicantProfile } from '@/features/app/features/applicant-profile'
import { resolveResumeTemplate } from '../utils/resolveResumeTemplate'
import styles from './ResumeEditor.module.css'

interface ResumePreviewDialogProps {
  open: boolean
  onClose: () => void
  editorStateJson: SerializedEditorState | null
  applicantProfile: ApplicantProfile
  theme: EditorThemeClasses
}

interface PreviewStateSyncPluginProps {
  serializedState: string
}

function PreviewStateSyncPlugin({
  serializedState,
}: Readonly<PreviewStateSyncPluginProps>) {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    const parsed = editor.parseEditorState(serializedState)
    editor.setEditorState(parsed)
  }, [editor, serializedState])

  return null
}

/**
 * Read-only modal preview of the resume document with all data fields
 * substituted with values from the applicant profile.
 */
export function ResumePreviewDialog({
  open,
  onClose,
  editorStateJson,
  applicantProfile,
  theme,
}: Readonly<ResumePreviewDialogProps>) {
  const { t } = useTranslation('resume')

  const serializedResolvedState = useMemo(() => {
    if (!open || !editorStateJson) return null
    const resolved = resolveResumeTemplate(editorStateJson, applicantProfile)
    return JSON.stringify(resolved)
  }, [open, editorStateJson, applicantProfile])

  const previewExtension = useMemo(
    () =>
      defineExtension({
        name: 'ResumePreview',
        namespace: 'ResumePreview',
        editable: false,
        theme,
        dependencies: [RichTextExtension, ListExtension],
        onError: (error: Error) => {
          console.error(error)
        },
      }),
    [theme],
  )

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pr: 1.5,
        }}
      >
        {t('preview.title')}
        <IconButton
          size="small"
          onClick={onClose}
          aria-label={t('preview.close')}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ bgcolor: 'action.hover', p: 3 }}>
        {serializedResolvedState && (
          <Paper
            variant="outlined"
            sx={{
              borderRadius: 1.5,
              bgcolor: 'background.paper',
              minHeight: 320,
              p: 1,
            }}
          >
            <LexicalExtensionComposer
              extension={previewExtension}
              contentEditable={null}
            >
              <ContentEditable
                className={styles.contentEditable}
                aria-label={t('preview.title')}
              />
              <PreviewStateSyncPlugin
                serializedState={serializedResolvedState}
              />
            </LexicalExtensionComposer>
          </Paper>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('preview.close')}</Button>
      </DialogActions>
    </Dialog>
  )
}

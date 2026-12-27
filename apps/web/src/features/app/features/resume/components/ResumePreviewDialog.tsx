import { ListExtension } from '@lexical/list'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer'
import { RichTextExtension } from '@lexical/rich-text'
import CloseIcon from '@mui/icons-material/Close'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import {
  defineExtension,
  type EditorThemeClasses,
  type SerializedEditorState,
} from 'lexical'
import { useEffect, useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { FullApplicantProfile } from '@/features/app/features/applicant-profile'
import {
  RESUME_PAGE_SIZES,
  type ResumePageSize,
} from '../constants/pageSizes'
import { resolveResumeTemplate } from '../lib/template-resolver'
import { PaginationPlugin } from './PaginationPlugin'
import styles from './ResumeEditor.module.css'

interface ResumePreviewDialogProps {
  open: boolean
  onClose: () => void
  editorStateJson: SerializedEditorState | null
  applicantProfile: FullApplicantProfile
  pageSize: ResumePageSize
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
  pageSize,
  theme,
}: Readonly<ResumePreviewDialogProps>) {
  const { t } = useTranslation('resume')
  const pageConfig = RESUME_PAGE_SIZES[pageSize]
  const previewSheetRef = useRef<HTMLDivElement>(null)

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
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pr: 1.5,
        }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
          <span>{t('preview.title')}</span>
          <Chip
            size="small"
            variant="outlined"
            label={`${pageConfig.label} (${pageConfig.dimensionsLabel})`}
          />
        </Stack>
        <IconButton
          size="small"
          onClick={onClose}
          aria-label={t('preview.close')}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent
        dividers
        sx={{ bgcolor: 'action.hover', p: 3, overflowX: 'auto' }}
      >
        {serializedResolvedState && (
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Paper
              ref={previewSheetRef}
              elevation={2}
              sx={{
                position: 'relative',
                width: pageConfig.widthCss,
                minHeight: pageConfig.minHeightCss,
                flexShrink: 0,
                boxSizing: 'border-box',
                borderRadius: 0.5,
                bgcolor: 'background.paper',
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
                <PaginationPlugin
                  sheetRef={previewSheetRef}
                  pageHeightPx={pageConfig.heightPx}
                />
              </LexicalExtensionComposer>
            </Paper>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>{t('preview.close')}</Button>
      </DialogActions>
    </Dialog>
  )
}

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useFullApplicantProfile } from '@/features/app/features/applicant-profile'
import {
  ResumeEditor,
  type ResumeEditorHandle,
} from '../components/ResumeEditor'
import { ResumeTemplatesBar } from '../components/ResumeTemplatesBar'
import {
  DEFAULT_RESUME_PAGE_SIZE,
  type ResumePageSize,
} from '../constants/pageSizes'
import {
  useCreateResumeTemplate,
  useDeleteResumeTemplate,
  useResumeTemplates,
  useUpdateResumeTemplate,
} from '../hooks/use-resume-templates'
import { resumeTemplatesService } from '../services/resume-templates.service'

/**
 * Resume page with a minimalist Lexical rich-text editor, saved template
 * management via the API, and live JSON serialization panel.
 */
export function ResumePage() {
  const { t } = useTranslation('resume')
  const {
    data: applicantProfile,
    isPending,
    isError,
    refetch,
  } = useFullApplicantProfile()
  const { data: templates = [] } = useResumeTemplates(Boolean(applicantProfile))
  const createTemplate = useCreateResumeTemplate()
  const updateTemplate = useUpdateResumeTemplate()
  const deleteTemplate = useDeleteResumeTemplate()

  const editorRef = useRef<ResumeEditorHandle>(null)
  const [selectedTemplateId, setSelectedTemplateId] = useState('')
  const [templateName, setTemplateName] = useState('')
  const [pageSize, setPageSize] = useState<ResumePageSize>(
    DEFAULT_RESUME_PAGE_SIZE,
  )
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false)
  const [templateError, setTemplateError] = useState<string | null>(null)
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null)

  const handleSelectTemplate = useCallback(
    async (templateId: string) => {
      setTemplateError(null)

      if (!templateId) {
        setSelectedTemplateId('')
        setTemplateName('')
        setPageSize(DEFAULT_RESUME_PAGE_SIZE)
        editorRef.current?.clear()
        return
      }

      setIsLoadingTemplate(true)
      try {
        const loaded = await resumeTemplatesService.getTemplate(templateId)
        setSelectedTemplateId(loaded.id)
        setTemplateName(loaded.name)
        setPageSize(loaded.pageSize)
        editorRef.current?.loadJson(JSON.stringify(loaded.content))
        setSnackbarMessage(t('templates.loaded'))
      } catch {
        setTemplateError(t('templates.loadError'))
      } finally {
        setIsLoadingTemplate(false)
      }
    },
    [t],
  )

  const handleSaveTemplate = useCallback(async () => {
    const trimmedName = templateName.trim()
    const content = editorRef.current?.getJson()
    if (!trimmedName || !content) return

    setTemplateError(null)
    try {
      if (selectedTemplateId) {
        const updated = await updateTemplate.mutateAsync({
          id: selectedTemplateId,
          payload: {
            name: trimmedName,
            pageSize,
            content: content as unknown as Record<string, unknown>,
          },
        })
        setTemplateName(updated.name)
        setSnackbarMessage(t('templates.updated'))
      } else {
        const created = await createTemplate.mutateAsync({
          name: trimmedName,
          pageSize,
          content: content as unknown as Record<string, unknown>,
        })
        setSelectedTemplateId(created.id)
        setTemplateName(created.name)
        setSnackbarMessage(t('templates.saved'))
      }
    } catch (error) {
      setTemplateError(
        error instanceof Error ? error.message : t('templates.saveError'),
      )
    }
  }, [
    createTemplate,
    pageSize,
    selectedTemplateId,
    t,
    templateName,
    updateTemplate,
  ])

  const handleSaveAsNewTemplate = useCallback(async () => {
    const trimmedName = templateName.trim()
    const content = editorRef.current?.getJson()
    if (!trimmedName || !content) return

    setTemplateError(null)
    try {
      const created = await createTemplate.mutateAsync({
        name: trimmedName,
        pageSize,
        content: content as unknown as Record<string, unknown>,
      })
      setSelectedTemplateId(created.id)
      setTemplateName(created.name)
      setSnackbarMessage(t('templates.saved'))
    } catch (error) {
      setTemplateError(
        error instanceof Error ? error.message : t('templates.saveError'),
      )
    }
  }, [createTemplate, pageSize, t, templateName])

  const handleDeleteTemplate = useCallback(async () => {
    if (!selectedTemplateId) return

    setTemplateError(null)
    try {
      await deleteTemplate.mutateAsync(selectedTemplateId)
      setSelectedTemplateId('')
      setTemplateName('')
      setPageSize(DEFAULT_RESUME_PAGE_SIZE)
      editorRef.current?.clear()
      setSnackbarMessage(t('templates.deleted'))
    } catch (error) {
      setTemplateError(
        error instanceof Error ? error.message : t('templates.deleteError'),
      )
    }
  }, [deleteTemplate, selectedTemplateId, t])

  const handleSelectTemplateTrigger = useCallback(
    (id: string) => {
      void handleSelectTemplate(id)
    },
    [handleSelectTemplate],
  )

  const handleTemplateNameChange = useCallback((value: string) => {
    setTemplateName(value)
    setTemplateError((prev) => (prev ? null : prev))
  }, [])

  const handleSaveTrigger = useCallback(() => {
    void handleSaveTemplate()
  }, [handleSaveTemplate])

  const handleSaveAsNewTrigger = useCallback(() => {
    void handleSaveAsNewTemplate()
  }, [handleSaveAsNewTemplate])

  const handleDeleteTrigger = useCallback(() => {
    void handleDeleteTemplate()
  }, [handleDeleteTemplate])

  if (isPending) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
        aria-label={t('loading')}
      >
        <CircularProgress />
      </Box>
    )
  }

  if (isError || !applicantProfile) {
    return (
      <Box sx={{ maxWidth: 840, mx: 'auto', px: { xs: 2, sm: 3 }, py: 3 }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void refetch()}>
              {t('retry')}
            </Button>
          }
        >
          {t('error')}
        </Alert>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        maxWidth: 1000,
        mx: 'auto',
        px: { xs: 2, sm: 3 },
        py: 3,
        height: 'calc(100vh - 64px)',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
      }}
    >
      <Box sx={{ mb: 2, flexShrink: 0 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {t('title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('subtitle')}
        </Typography>
      </Box>

      <Stack spacing={2} sx={{ flex: 1, minHeight: 0 }}>
        <ResumeTemplatesBar
          templates={templates}
          selectedTemplateId={selectedTemplateId}
          templateName={templateName}
          isLoadingTemplate={isLoadingTemplate}
          isSaving={createTemplate.isPending || updateTemplate.isPending}
          isDeleting={deleteTemplate.isPending}
          errorMessage={templateError}
          onSelectTemplate={handleSelectTemplateTrigger}
          onTemplateNameChange={handleTemplateNameChange}
          onSave={handleSaveTrigger}
          onSaveAsNew={handleSaveAsNewTrigger}
          onDelete={handleDeleteTrigger}
        />

        <ResumeEditor
          ref={editorRef}
          applicantProfile={applicantProfile}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
        />
      </Stack>

      <Snackbar
        open={Boolean(snackbarMessage)}
        autoHideDuration={3000}
        onClose={() => setSnackbarMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarMessage(null)}
          severity="success"
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Box>
  )
}

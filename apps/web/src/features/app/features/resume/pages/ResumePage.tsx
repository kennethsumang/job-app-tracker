import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined'
import UploadOutlinedIcon from '@mui/icons-material/UploadOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Paper from '@mui/material/Paper'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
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

  const [serializedJson, setSerializedJson] = useState('')
  const [jsonError, setJsonError] = useState<string | null>(null)
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null)

  const handleJsonChange = useCallback((json: string) => {
    setSerializedJson(json)
    setJsonError(null)
  }, [])

  async function handleSelectTemplate(templateId: string) {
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
  }

  async function handleSaveTemplate() {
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
  }

  async function handleSaveAsNewTemplate() {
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
  }

  async function handleDeleteTemplate() {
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
  }

  async function handleCopyJson() {
    if (!serializedJson) return
    try {
      await navigator.clipboard.writeText(serializedJson)
      setSnackbarMessage(t('json.copied'))
    } catch {
      setJsonError(t('json.copyError'))
    }
  }

  function handleLoadJson() {
    if (!serializedJson.trim()) return
    try {
      editorRef.current?.loadJson(serializedJson)
      setJsonError(null)
      setSnackbarMessage(t('json.loaded'))
    } catch {
      setJsonError(t('json.invalidError'))
    }
  }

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
    <Box sx={{ maxWidth: 840, mx: 'auto', px: { xs: 2, sm: 3 }, py: 3 }}>
      <Box sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {t('title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('subtitle')}
        </Typography>
      </Box>

      <Stack spacing={3}>
        <ResumeTemplatesBar
          templates={templates}
          selectedTemplateId={selectedTemplateId}
          templateName={templateName}
          isLoadingTemplate={isLoadingTemplate}
          isSaving={createTemplate.isPending || updateTemplate.isPending}
          isDeleting={deleteTemplate.isPending}
          errorMessage={templateError}
          onSelectTemplate={(id) => void handleSelectTemplate(id)}
          onTemplateNameChange={(value) => {
            setTemplateName(value)
            if (templateError) setTemplateError(null)
          }}
          onSave={() => void handleSaveTemplate()}
          onSaveAsNew={() => void handleSaveAsNewTemplate()}
          onDelete={() => void handleDeleteTemplate()}
        />

        <ResumeEditor
          ref={editorRef}
          applicantProfile={applicantProfile}
          pageSize={pageSize}
          onPageSizeChange={setPageSize}
          onJsonChange={handleJsonChange}
        />

        <Paper variant="outlined" sx={{ borderRadius: 2, p: 2 }}>
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              mb: 1.5,
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {t('json.title')}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<ContentCopyOutlinedIcon />}
                onClick={handleCopyJson}
                disabled={!serializedJson}
              >
                {t('json.copy')}
              </Button>
              <Button
                size="small"
                variant="contained"
                startIcon={<UploadOutlinedIcon />}
                onClick={handleLoadJson}
                disabled={!serializedJson.trim()}
              >
                {t('json.load')}
              </Button>
            </Stack>
          </Stack>

          {jsonError && (
            <Alert severity="error" sx={{ mb: 1.5 }}>
              {jsonError}
            </Alert>
          )}

          <TextField
            fullWidth
            multiline
            minRows={8}
            maxRows={18}
            value={serializedJson}
            onChange={(event) => {
              setSerializedJson(event.target.value)
              if (jsonError) setJsonError(null)
            }}
            placeholder={t('json.placeholder')}
            slotProps={{
              input: {
                sx: {
                  fontFamily: 'monospace',
                  fontSize: '0.82rem',
                },
              },
            }}
            aria-label={t('json.title')}
          />
        </Paper>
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

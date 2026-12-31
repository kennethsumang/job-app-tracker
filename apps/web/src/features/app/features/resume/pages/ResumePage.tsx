import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useFullApplicantProfile } from '@/features/app/features/applicant-profile'
import { ApiError } from '@/lib/api.library'
import {
  ResumeEditor,
  type ResumeEditorHandle,
} from '../components/ResumeEditor'
import { ResumeRatingPanel } from '../components/ResumeRatingPanel'
import { ResumeTemplatesBar } from '../components/ResumeTemplatesBar'
import {
  DEFAULT_RESUME_PAGE_SIZE,
  type ResumePageSize,
} from '../constants/pageSizes'
import {
  useCreateResumeTemplate,
  useDeleteResumeTemplate,
  useRateResumeTemplate,
  useResumeTemplates,
  useUpdateResumeTemplate,
} from '../hooks/use-resume-templates'
import {
  extractPlainTextFromLexical,
  redactApplicantProfileForRating,
  resolveResumeTemplate,
} from '../lib/template-resolver'
import { resumeTemplatesService } from '../services/resume-templates.service'
import type { ResumeTemplateRating } from '../types/resume-templates'

const MIN_RESUME_RATING_TEXT_LENGTH = 20
const MAX_RESUME_RATING_TEXT_LENGTH = 25_000

type RatingErrorKey =
  | 'rating.emptyError'
  | 'rating.tooLongError'
  | 'rating.rateLimitError'
  | 'rating.disabledError'
  | 'rating.unavailableError'
  | 'rating.timeoutError'
  | 'rating.genericError'

function buildRateResumePayload(text: string, templateName: string) {
  const title = templateName.trim()
  return title ? { text, title } : { text }
}

function validateResumeRatingText(text: string): RatingErrorKey | null {
  if (text.length < MIN_RESUME_RATING_TEXT_LENGTH) return 'rating.emptyError'
  if (text.length > MAX_RESUME_RATING_TEXT_LENGTH) return 'rating.tooLongError'
  return null
}

function resolveRatingErrorKey(error: unknown): RatingErrorKey {
  if (!(error instanceof ApiError)) {
    return 'rating.genericError'
  }
  if (error.status === 400) return 'rating.emptyError'
  if (error.status === 429) return 'rating.rateLimitError'
  if (
    error.status === 503 &&
    error.message.toLowerCase().includes('disabled')
  ) {
    return 'rating.disabledError'
  }
  if (error.status === 502 || error.status === 503) {
    return 'rating.unavailableError'
  }
  if (error.isNetworkError && error.message.includes('timed out')) {
    return 'rating.timeoutError'
  }
  return 'rating.genericError'
}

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
  const rateTemplate = useRateResumeTemplate()

  const editorRef = useRef<ResumeEditorHandle>(null)
  const rateAbortRef = useRef<AbortController | null>(null)
  const [selectedTemplateId, setSelectedTemplateId] = useState('')
  const [templateName, setTemplateName] = useState('')
  const [pageSize, setPageSize] = useState<ResumePageSize>(
    DEFAULT_RESUME_PAGE_SIZE,
  )
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false)
  const [templateError, setTemplateError] = useState<string | null>(null)
  const [ratingResult, setRatingResult] = useState<ResumeTemplateRating | null>(
    null,
  )
  const [ratingError, setRatingError] = useState<string | null>(null)
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null)

  const abortInFlightRating = useCallback(() => {
    if (rateAbortRef.current) {
      rateAbortRef.current.abort()
      rateAbortRef.current = null
    }
  }, [])

  useEffect(() => abortInFlightRating, [abortInFlightRating])

  const handleSelectTemplate = useCallback(
    async (templateId: string) => {
      abortInFlightRating()
      setTemplateError(null)
      setRatingResult(null)
      setRatingError(null)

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
    [abortInFlightRating, t],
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

    abortInFlightRating()
    setTemplateError(null)
    setRatingResult(null)
    setRatingError(null)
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
  }, [abortInFlightRating, deleteTemplate, selectedTemplateId, t])

  const handleRateTemplate = useCallback(async () => {
    const editorJson = editorRef.current?.getJson()
    if (!editorJson || !applicantProfile) return

    const redactedProfile = redactApplicantProfileForRating(applicantProfile)
    const resolvedState = resolveResumeTemplate(editorJson, redactedProfile)
    const resumeText = extractPlainTextFromLexical(resolvedState)
    const validationErrorKey = validateResumeRatingText(resumeText)

    if (validationErrorKey) {
      setRatingResult(null)
      setRatingError(t(validationErrorKey))
      return
    }

    abortInFlightRating()
    const controller = new AbortController()
    rateAbortRef.current = controller

    setRatingError(null)
    setRatingResult(null)

    try {
      const result = await rateTemplate.mutateAsync({
        payload: buildRateResumePayload(resumeText, templateName),
        signal: controller.signal,
      })
      if (controller.signal.aborted) return
      setRatingResult(result)
      setSnackbarMessage(
        t('rating.completedAnnouncement', {
          score: result.rating.toFixed(1),
        }),
      )
    } catch (error) {
      if (controller.signal.aborted) return
      setRatingError(t(resolveRatingErrorKey(error)))
    } finally {
      if (rateAbortRef.current === controller) {
        rateAbortRef.current = null
      }
    }
  }, [abortInFlightRating, applicantProfile, rateTemplate, t, templateName])

  const handleCancelRating = useCallback(() => {
    abortInFlightRating()
    setRatingError(null)
    setSnackbarMessage(t('rating.cancelled'))
  }, [abortInFlightRating, t])

  const handleDismissRating = useCallback(() => {
    setRatingResult(null)
    setRatingError(null)
  }, [])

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

  const handleRateTrigger = useCallback(() => {
    void handleRateTemplate()
  }, [handleRateTemplate])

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
          isRating={rateTemplate.isPending}
          errorMessage={templateError}
          onSelectTemplate={handleSelectTemplateTrigger}
          onTemplateNameChange={handleTemplateNameChange}
          onSave={handleSaveTrigger}
          onSaveAsNew={handleSaveAsNewTrigger}
          onDelete={handleDeleteTrigger}
          onRate={handleRateTrigger}
        />

        <ResumeRatingPanel
          isRating={rateTemplate.isPending}
          ratingResult={ratingResult}
          ratingError={ratingError}
          onCancel={handleCancelRating}
          onDismiss={handleDismissRating}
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

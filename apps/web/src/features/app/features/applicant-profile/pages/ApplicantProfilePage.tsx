import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApplicantProfileBasicSection } from '@/features/app/features/applicant-profile/components/ApplicantProfileBasicSection'
import { ApplicantProfileCustomFieldsSection } from '@/features/app/features/applicant-profile/components/ApplicantProfileCustomFieldsSection'
import { ApplicantProfileLinksSection } from '@/features/app/features/applicant-profile/components/ApplicantProfileLinksSection'
import { ResetProfileDialog } from '@/features/app/features/applicant-profile/components/ResetProfileDialog'
import {
  useApplicantProfile,
  useResetApplicantProfile,
  useUpdateApplicantProfile,
} from '@/features/app/features/applicant-profile/hooks/use-applicant-profile'
import type { ApplicantProfileFormInput } from '@/features/app/features/applicant-profile/types'
import {
  ApplicantProfileFormValidator,
  createEmptyCustomFieldRow,
  createEmptyLinkRow,
  profileToFormInput,
  toUpdateApplicantProfilePayload,
} from '@/features/app/features/applicant-profile/validators/applicant-profile-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'
import { ApiError } from '@/lib/api.library'

interface SnackbarState {
  open: boolean
  message: string
  error: boolean
}

type ErrorKey =
  | 'errors.loadGeneric'
  | 'errors.loadNetwork'
  | 'errors.loadUnauthorized'
  | 'errors.saveGeneric'
  | 'errors.saveNetwork'
  | 'errors.saveUnauthorized'
  | 'errors.resetGeneric'
  | 'errors.resetNetwork'
  | 'errors.tooManyRequests'

const validator = new ApplicantProfileFormValidator()

function mapApiValidationDetails(error: ApiError): ValidationErrors {
  const mapped: ValidationErrors = {}
  for (const detail of error.details ?? []) {
    if (!mapped[detail.field]) {
      mapped[detail.field] = []
    }
    mapped[detail.field].push(detail.message)
  }
  return mapped
}

function getLoadErrorKey(error: unknown): ErrorKey {
  if (!(error instanceof ApiError)) return 'errors.loadGeneric'
  if (error.isNetworkError) return 'errors.loadNetwork'
  if (error.isUnauthorized) return 'errors.loadUnauthorized'
  return 'errors.loadGeneric'
}

function getMutationErrorKey(
  error: unknown,
  action: 'save' | 'reset',
): ErrorKey {
  const genericKey: ErrorKey =
    action === 'save' ? 'errors.saveGeneric' : 'errors.resetGeneric'
  if (!(error instanceof ApiError)) return genericKey
  if (error.isNetworkError) {
    return action === 'save' ? 'errors.saveNetwork' : 'errors.resetNetwork'
  }
  if (error.isUnauthorized) return 'errors.saveUnauthorized'
  if (error.status === 429) return 'errors.tooManyRequests'
  return genericKey
}

function stripErrorsWithPrefix(
  errors: ValidationErrors,
  prefix: string,
): ValidationErrors {
  const next: ValidationErrors = {}
  for (const [key, value] of Object.entries(errors)) {
    if (!key.startsWith(prefix)) next[key] = value
  }
  return next
}

/**
 * Applicant Profile page (`/app/profile`).
 *
 * Lets the authenticated user view, edit, validate, save, discard unsaved
 * edits, or reset their applicant profile back to empty default values.
 */
export function ApplicantProfilePage() {
  const { t } = useTranslation('applicantProfile')
  const {
    data: profile,
    isPending,
    isError,
    error: loadError,
    refetch,
  } = useApplicantProfile()
  const updateMutation = useUpdateApplicantProfile()
  const resetMutation = useResetApplicantProfile()

  const [form, setForm] = useState<ApplicantProfileFormInput | null>(null)
  const [baseline, setBaseline] = useState<ApplicantProfileFormInput | null>(
    null,
  )
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [resetDialogError, setResetDialogError] = useState<string | null>(null)
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    error: false,
  })

  const errorAlertRef = useRef<HTMLDivElement | null>(null)

  // Initialize local form state once the server profile loads.
  useEffect(() => {
    if (profile && form === null) {
      const initial = profileToFormInput(profile)
      setForm(initial)
      setBaseline(initial)
    }
  }, [profile, form])

  const isDirty = useMemo(() => {
    if (!form || !baseline) return false
    return (
      JSON.stringify(toUpdateApplicantProfilePayload(form)) !==
      JSON.stringify(toUpdateApplicantProfilePayload(baseline))
    )
  }, [form, baseline])

  const isMutating = updateMutation.isPending || resetMutation.isPending

  function showSnackbar(message: string, error = false) {
    setSnackbar({ open: true, message, error })
  }

  function clearFieldError(path: string) {
    setFieldErrors((prev) => {
      if (!(path in prev)) return prev
      const next = { ...prev }
      delete next[path]
      return next
    })
  }

  function focusErrorBanner() {
    queueMicrotask(() => {
      errorAlertRef.current?.focus()
    })
  }

  function handleScalarChange(
    field: 'fullName' | 'headline' | 'email' | 'phone' | 'location' | 'summary',
    value: string,
  ) {
    setForm((prev) => (prev ? { ...prev, [field]: value } : prev))
    clearFieldError(field)
    setFormError(null)
  }

  function handleAddLink() {
    setForm((prev) =>
      prev ? { ...prev, links: [...prev.links, createEmptyLinkRow()] } : prev,
    )
    clearFieldError('links')
    setFormError(null)
  }

  function handleLinkChange(
    index: number,
    field: 'label' | 'url' | 'type',
    value: string,
  ) {
    setForm((prev) => {
      if (!prev) return prev
      const nextLinks = prev.links.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      )
      return { ...prev, links: nextLinks }
    })
    clearFieldError(`links.${index}.${field}`)
    setFormError(null)
  }

  function handleRemoveLink(index: number) {
    setForm((prev) =>
      prev
        ? { ...prev, links: prev.links.filter((_, i) => i !== index) }
        : prev,
    )
    setFieldErrors((prev) => stripErrorsWithPrefix(prev, 'links'))
    setFormError(null)
  }

  function handleAddCustomField() {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            customFields: [...prev.customFields, createEmptyCustomFieldRow()],
          }
        : prev,
    )
    clearFieldError('customFields')
    setFormError(null)
  }

  function handleCustomFieldChange(
    index: number,
    field: 'label' | 'value',
    value: string,
  ) {
    setForm((prev) => {
      if (!prev) return prev
      const nextFields = prev.customFields.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      )
      return { ...prev, customFields: nextFields }
    })
    clearFieldError(`customFields.${index}.${field}`)
    setFormError(null)
  }

  function handleRemoveCustomField(index: number) {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            customFields: prev.customFields.filter((_, i) => i !== index),
          }
        : prev,
    )
    setFieldErrors((prev) => stripErrorsWithPrefix(prev, 'customFields'))
    setFormError(null)
  }

  function handleDiscardChanges() {
    if (!baseline) return
    setForm(baseline)
    setFieldErrors({})
    setFormError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form || isMutating) return

    setFormError(null)
    const validation = validator.validate(form)
    if (!validation.success) {
      setFieldErrors(validation.errors)
      setFormError(t('errors.validationSummary'))
      focusErrorBanner()
      return
    }

    setFieldErrors({})
    const payload = toUpdateApplicantProfilePayload(validation.data)

    try {
      const updated = await updateMutation.mutateAsync(payload)
      const synced = profileToFormInput(updated)
      setForm(synced)
      setBaseline(synced)
      showSnackbar(t('feedback.saved'))
    } catch (error) {
      if (error instanceof ApiError && error.isValidationError) {
        setFieldErrors(mapApiValidationDetails(error))
        setFormError(t('errors.validationSummary'))
      } else {
        setFormError(t(getMutationErrorKey(error, 'save')))
      }
      focusErrorBanner()
    }
  }

  async function handleConfirmReset() {
    setResetDialogError(null)
    try {
      const reset = await resetMutation.mutateAsync()
      const synced = profileToFormInput(reset)
      setForm(synced)
      setBaseline(synced)
      setFieldErrors({})
      setFormError(null)
      setResetDialogOpen(false)
      showSnackbar(t('feedback.resetSuccess'))
    } catch (error) {
      setResetDialogError(t(getMutationErrorKey(error, 'reset')))
    }
  }

  if (isPending || (profile && !form)) {
    return (
      <Box
        role="status"
        aria-label={t('loading')}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '60vh',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  if (isError || !form) {
    return (
      <Box sx={{ maxWidth: 760, mx: 'auto', p: 3 }}>
        <Alert
          severity="error"
          role="alert"
          action={
            <Button
              type="button"
              color="inherit"
              size="small"
              onClick={() => void refetch()}
            >
              {t('actions.retry')}
            </Button>
          }
        >
          {t(getLoadErrorKey(loadError))}
        </Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ maxWidth: 760, mx: 'auto', px: { xs: 2, sm: 3 }, py: 3 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
          {t('title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {t('subtitle')}
        </Typography>
      </Box>

      {formError ? (
        <Alert
          ref={errorAlertRef}
          tabIndex={-1}
          severity="error"
          role="alert"
          sx={{ mb: 2 }}
        >
          {formError}
        </Alert>
      ) : null}

      <Paper
        component="form"
        noValidate
        onSubmit={handleSubmit}
        variant="outlined"
        sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}
      >
        <Stack spacing={3} divider={<Divider />}>
          <ApplicantProfileBasicSection
            form={form}
            errors={fieldErrors}
            disabled={isMutating}
            onFieldChange={handleScalarChange}
          />

          <ApplicantProfileLinksSection
            links={form.links}
            errors={fieldErrors}
            disabled={isMutating}
            onAdd={handleAddLink}
            onChange={handleLinkChange}
            onRemove={handleRemoveLink}
          />

          <ApplicantProfileCustomFieldsSection
            customFields={form.customFields}
            errors={fieldErrors}
            disabled={isMutating}
            onAdd={handleAddCustomField}
            onChange={handleCustomFieldChange}
            onRemove={handleRemoveCustomField}
          />

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
              gap: 1.5,
            }}
          >
            <Button
              type="button"
              variant="outlined"
              onClick={handleDiscardChanges}
              disabled={!isDirty || isMutating}
            >
              {t('actions.discard')}
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveOutlinedIcon />}
              disabled={!isDirty || isMutating}
            >
              {updateMutation.isPending
                ? t('actions.saving')
                : t('actions.save')}
            </Button>
          </Box>
        </Stack>
      </Paper>

      <Paper
        component="section"
        aria-labelledby="applicant-profile-reset-heading"
        variant="outlined"
        sx={{
          mt: 3,
          p: { xs: 2, sm: 3 },
          borderRadius: 2,
          borderColor: 'error.light',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box>
            <Typography
              id="applicant-profile-reset-heading"
              variant="subtitle1"
              component="h2"
              color="error"
              sx={{ fontWeight: 600 }}
            >
              {t('dangerZone.heading')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {t('dangerZone.description')}
            </Typography>
          </Box>

          <Button
            type="button"
            variant="outlined"
            color="error"
            startIcon={<RestartAltOutlinedIcon />}
            onClick={() => {
              setResetDialogError(null)
              setResetDialogOpen(true)
            }}
            disabled={isMutating}
            sx={{ flexShrink: 0 }}
          >
            {t('dangerZone.resetButton')}
          </Button>
        </Box>
      </Paper>

      <ResetProfileDialog
        open={resetDialogOpen}
        isPending={resetMutation.isPending}
        errorMessage={resetDialogError}
        onClose={() => {
          setResetDialogOpen(false)
          setResetDialogError(null)
        }}
        onConfirm={() => void handleConfirmReset()}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.error ? 'error' : 'success'}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

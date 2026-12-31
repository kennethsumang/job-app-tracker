import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  EducationCard,
  type EducationScalarField,
} from '@/features/app/features/applicant-profile/components/EducationCard'
import {
  useEducations,
  useSyncEducations,
} from '@/features/app/features/applicant-profile/hooks/use-educations'
import type { EducationsFormInput } from '@/features/app/features/applicant-profile/types'
import {
  createEmptyEducationRow,
  EDUCATION_LIMITS,
  EducationsFormValidator,
  educationsToFormInput,
  toSyncEducationsPayload,
} from '@/features/app/features/applicant-profile/validators/educations-form.validator'
import {
  createEmptyHighlightRow,
  createEmptyMetadataRow,
} from '@/features/app/features/applicant-profile/validators/work-experiences-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'
import { ApiError } from '@/lib/api.library'

type EducationErrorKey =
  | 'educations.errors.loadGeneric'
  | 'educations.errors.loadNetwork'
  | 'educations.errors.loadUnauthorized'
  | 'educations.errors.saveGeneric'
  | 'educations.errors.saveNetwork'
  | 'educations.errors.saveUnauthorized'
  | 'educations.errors.tooManyRequests'

interface EducationsTabPanelProps {
  onDirtyChange: (dirty: boolean) => void
  onFeedback: (message: string, isError?: boolean) => void
}

const validator = new EducationsFormValidator()
const ITEM_ERROR_INDEX_PATTERN = /^items\.(\d+)(?:\.|$)/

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

function getLoadErrorKey(error: unknown): EducationErrorKey {
  if (!(error instanceof ApiError)) return 'educations.errors.loadGeneric'
  if (error.isNetworkError) return 'educations.errors.loadNetwork'
  if (error.isUnauthorized) return 'educations.errors.loadUnauthorized'
  return 'educations.errors.loadGeneric'
}

function getSaveErrorKey(error: unknown): EducationErrorKey {
  if (!(error instanceof ApiError)) return 'educations.errors.saveGeneric'
  if (error.isNetworkError) return 'educations.errors.saveNetwork'
  if (error.isUnauthorized) return 'educations.errors.saveUnauthorized'
  if (error.status === 429) return 'educations.errors.tooManyRequests'
  return 'educations.errors.saveGeneric'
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

function collectInvalidItemKeys(
  errors: ValidationErrors,
  items: EducationsFormInput['items'],
): string[] {
  const keys: string[] = []
  for (const field of Object.keys(errors)) {
    const match = ITEM_ERROR_INDEX_PATTERN.exec(field)
    if (!match) continue
    const row = items[Number(match[1])]
    if (row) keys.push(row._key)
  }
  return keys
}

/**
 * Education tab panel for `/app/profile`.
 *
 * Manages the full list of education entries via atomic sync
 * (`GET`/`PUT /applicant-profiles/me/educations`), supporting collapsible
 * cards, keyboard-accessible reordering, highlights, metadata, validation,
 * discard, and save.
 */
export function EducationsTabPanel({
  onDirtyChange,
  onFeedback,
}: Readonly<EducationsTabPanelProps>) {
  const { t } = useTranslation('applicantProfile')
  const {
    data: educations,
    isPending,
    isError,
    error: loadError,
    refetch,
  } = useEducations()
  const syncMutation = useSyncEducations()

  const [form, setForm] = useState<EducationsFormInput | null>(null)
  const [baseline, setBaseline] = useState<EducationsFormInput | null>(null)
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set())
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  const errorAlertRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (educations && form === null) {
      const initial = educationsToFormInput(educations)
      setForm(initial)
      setBaseline(initial)
    }
  }, [educations, form])

  const isDirty = useMemo(() => {
    if (!form || !baseline) return false
    return (
      JSON.stringify(toSyncEducationsPayload(form)) !==
      JSON.stringify(toSyncEducationsPayload(baseline))
    )
  }, [form, baseline])

  useEffect(() => {
    onDirtyChange(isDirty)
    return () => onDirtyChange(false)
  }, [isDirty, onDirtyChange])

  const isSaving = syncMutation.isPending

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

  function expandKeys(keys: string[]) {
    if (keys.length === 0) return
    setExpandedKeys((prev) => {
      const next = new Set(prev)
      for (const key of keys) next.add(key)
      return next
    })
  }

  function handleToggleExpand(key: string) {
    setExpandedKeys((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function handleAddEducation() {
    const newRow = createEmptyEducationRow()
    setForm((prev) => (prev ? { items: [...prev.items, newRow] } : prev))
    setExpandedKeys((prev) => new Set(prev).add(newRow._key))
    clearFieldError('items')
    setFormError(null)
  }

  function handleRemoveEducation(index: number) {
    setForm((prev) => {
      if (!prev) return prev
      const removed = prev.items[index]
      if (removed) {
        setExpandedKeys((prevKeys) => {
          if (!prevKeys.has(removed._key)) return prevKeys
          const next = new Set(prevKeys)
          next.delete(removed._key)
          return next
        })
      }
      return { items: prev.items.filter((_, i) => i !== index) }
    })
    setFieldErrors((prev) => stripErrorsWithPrefix(prev, 'items'))
    setFormError(null)
  }

  function handleMoveEducation(index: number, direction: -1 | 1) {
    setForm((prev) => {
      if (!prev) return prev
      const targetIndex = index + direction
      if (targetIndex < 0 || targetIndex >= prev.items.length) return prev
      const nextItems = [...prev.items]
      const [moved] = nextItems.splice(index, 1)
      nextItems.splice(targetIndex, 0, moved)
      return { items: nextItems }
    })
    setFieldErrors((prev) => stripErrorsWithPrefix(prev, 'items'))
    setFormError(null)
  }

  function handleScalarChange(
    index: number,
    field: EducationScalarField,
    value: string,
  ) {
    setForm((prev) => {
      if (!prev) return prev
      return {
        items: prev.items.map((item, i) =>
          i === index ? { ...item, [field]: value } : item,
        ),
      }
    })
    clearFieldError(`items.${index}.${field}`)
    if (field === 'startDate') clearFieldError(`items.${index}.endDate`)
    setFormError(null)
  }

  function handleIsCurrentChange(index: number, checked: boolean) {
    setForm((prev) => {
      if (!prev) return prev
      return {
        items: prev.items.map((item, i) =>
          i === index
            ? {
                ...item,
                isCurrent: checked,
                endDate: checked ? '' : item.endDate,
              }
            : item,
        ),
      }
    })
    clearFieldError(`items.${index}.endDate`)
    clearFieldError(`items.${index}.isCurrent`)
    setFormError(null)
  }

  function handleAddHighlight(index: number) {
    setForm((prev) => {
      if (!prev) return prev
      return {
        items: prev.items.map((item, i) =>
          i === index
            ? {
                ...item,
                highlights: [...item.highlights, createEmptyHighlightRow()],
              }
            : item,
        ),
      }
    })
    clearFieldError(`items.${index}.highlights`)
    setFormError(null)
  }

  function handleHighlightChange(
    index: number,
    highlightIndex: number,
    value: string,
  ) {
    setForm((prev) => {
      if (!prev) return prev
      return {
        items: prev.items.map((item, i) =>
          i === index
            ? {
                ...item,
                highlights: item.highlights.map((h, hi) =>
                  hi === highlightIndex ? { ...h, value } : h,
                ),
              }
            : item,
        ),
      }
    })
    clearFieldError(`items.${index}.highlights.${highlightIndex}.value`)
    setFormError(null)
  }

  function handleRemoveHighlight(index: number, highlightIndex: number) {
    setForm((prev) => {
      if (!prev) return prev
      return {
        items: prev.items.map((item, i) =>
          i === index
            ? {
                ...item,
                highlights: item.highlights.filter(
                  (_, hi) => hi !== highlightIndex,
                ),
              }
            : item,
        ),
      }
    })
    setFieldErrors((prev) =>
      stripErrorsWithPrefix(prev, `items.${index}.highlights`),
    )
    setFormError(null)
  }

  function handleAddMetadata(index: number) {
    setForm((prev) => {
      if (!prev) return prev
      return {
        items: prev.items.map((item, i) =>
          i === index
            ? {
                ...item,
                metadata: [...item.metadata, createEmptyMetadataRow()],
              }
            : item,
        ),
      }
    })
    clearFieldError(`items.${index}.metadata`)
    setFormError(null)
  }

  function handleMetadataChange(
    index: number,
    metaIndex: number,
    field: 'key' | 'value',
    value: string,
  ) {
    setForm((prev) => {
      if (!prev) return prev
      return {
        items: prev.items.map((item, i) =>
          i === index
            ? {
                ...item,
                metadata: item.metadata.map((m, mi) =>
                  mi === metaIndex ? { ...m, [field]: value } : m,
                ),
              }
            : item,
        ),
      }
    })
    clearFieldError(`items.${index}.metadata.${metaIndex}.${field}`)
    setFormError(null)
  }

  function handleRemoveMetadata(index: number, metaIndex: number) {
    setForm((prev) => {
      if (!prev) return prev
      return {
        items: prev.items.map((item, i) =>
          i === index
            ? {
                ...item,
                metadata: item.metadata.filter((_, mi) => mi !== metaIndex),
              }
            : item,
        ),
      }
    })
    setFieldErrors((prev) =>
      stripErrorsWithPrefix(prev, `items.${index}.metadata`),
    )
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
    if (!form || isSaving) return

    setFormError(null)
    const validation = validator.validate(form)
    if (!validation.success) {
      setFieldErrors(validation.errors)
      expandKeys(collectInvalidItemKeys(validation.errors, form.items))
      setFormError(t('educations.errors.validationSummary'))
      focusErrorBanner()
      return
    }

    setFieldErrors({})
    const payload = toSyncEducationsPayload(validation.data)

    try {
      const synced = await syncMutation.mutateAsync(payload)
      const nextForm = educationsToFormInput(synced)
      setForm(nextForm)
      setBaseline(nextForm)
      onFeedback(t('educations.feedback.saved'))
    } catch (error) {
      if (error instanceof ApiError && error.isValidationError) {
        const mapped = mapApiValidationDetails(error)
        setFieldErrors(mapped)
        expandKeys(collectInvalidItemKeys(mapped, form.items))
        setFormError(t('educations.errors.validationSummary'))
      } else {
        setFormError(t(getSaveErrorKey(error)))
      }
      focusErrorBanner()
    }
  }

  if (isPending || (educations && !form)) {
    return (
      <Box
        role="status"
        aria-label={t('educations.loading')}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '40vh',
        }}
      >
        <CircularProgress />
      </Box>
    )
  }

  if (isError || !form) {
    return (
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
    )
  }

  const atLimit = form.items.length >= EDUCATION_LIMITS.maxItems
  const itemsArrayError = fieldErrors.items?.[0]

  return (
    <Box component="form" noValidate onSubmit={handleSubmit}>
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

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
        {/* Section header */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
            mb: 2.5,
          }}
        >
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
              <Typography
                id="educations-section-heading"
                variant="subtitle1"
                component="h2"
                sx={{ fontWeight: 600 }}
              >
                {t('educations.heading')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t('educations.count', {
                  count: form.items.length,
                  max: EDUCATION_LIMITS.maxItems,
                })}
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {t('educations.subtitle')}
            </Typography>
          </Box>

          <Button
            type="button"
            variant="outlined"
            size="small"
            startIcon={<AddOutlinedIcon />}
            onClick={handleAddEducation}
            disabled={isSaving || atLimit}
            sx={{ flexShrink: 0 }}
          >
            {t('educations.add')}
          </Button>
        </Box>

        {itemsArrayError ? (
          <Typography variant="body2" color="error" role="alert" sx={{ mb: 2 }}>
            {itemsArrayError}
          </Typography>
        ) : null}

        {form.items.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: 5,
              px: 2,
              border: 1,
              borderStyle: 'dashed',
              borderColor: 'divider',
              borderRadius: 2,
            }}
          >
            <SchoolOutlinedIcon
              color="action"
              sx={{ fontSize: 40, mb: 1 }}
              aria-hidden="true"
            />
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('educations.empty')}
            </Typography>
            <Button
              type="button"
              variant="contained"
              size="small"
              startIcon={<AddOutlinedIcon />}
              onClick={handleAddEducation}
              disabled={isSaving}
            >
              {t('educations.emptyCta')}
            </Button>
          </Box>
        ) : (
          <Stack spacing={2}>
            {form.items.map((item, index) => (
              <EducationCard
                key={item._key}
                item={item}
                index={index}
                totalCount={form.items.length}
                expanded={expandedKeys.has(item._key)}
                errors={fieldErrors}
                disabled={isSaving}
                onToggleExpand={() => handleToggleExpand(item._key)}
                onMoveUp={() => handleMoveEducation(index, -1)}
                onMoveDown={() => handleMoveEducation(index, 1)}
                onRemove={() => handleRemoveEducation(index)}
                onFieldChange={(field, value) =>
                  handleScalarChange(index, field, value)
                }
                onIsCurrentChange={(checked) =>
                  handleIsCurrentChange(index, checked)
                }
                onAddHighlight={() => handleAddHighlight(index)}
                onHighlightChange={(hIndex, value) =>
                  handleHighlightChange(index, hIndex, value)
                }
                onRemoveHighlight={(hIndex) =>
                  handleRemoveHighlight(index, hIndex)
                }
                onAddMetadata={() => handleAddMetadata(index)}
                onMetadataChange={(mIndex, field, value) =>
                  handleMetadataChange(index, mIndex, field, value)
                }
                onRemoveMetadata={(mIndex) =>
                  handleRemoveMetadata(index, mIndex)
                }
              />
            ))}
          </Stack>
        )}

        {atLimit ? (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 1.5 }}
          >
            {t('educations.limitReached', { max: EDUCATION_LIMITS.maxItems })}
          </Typography>
        ) : null}

        {/* Save / Discard bar */}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
            gap: 1.5,
            mt: 3,
            pt: 2.5,
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          <Button
            type="button"
            variant="outlined"
            onClick={handleDiscardChanges}
            disabled={!isDirty || isSaving}
          >
            {t('actions.discard')}
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={<SaveOutlinedIcon />}
            disabled={!isDirty || isSaving}
          >
            {isSaving ? t('actions.saving') : t('actions.save')}
          </Button>
        </Box>
      </Paper>
    </Box>
  )
}

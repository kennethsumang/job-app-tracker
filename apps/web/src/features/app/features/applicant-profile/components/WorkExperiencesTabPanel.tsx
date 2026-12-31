import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded'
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
  WorkExperienceCard,
  type WorkExperienceScalarField,
} from '@/features/app/features/applicant-profile/components/WorkExperienceCard'
import {
  useSyncWorkExperiences,
  useWorkExperiences,
} from '@/features/app/features/applicant-profile/hooks/use-work-experiences'
import type { WorkExperiencesFormInput } from '@/features/app/features/applicant-profile/types'
import {
  createEmptyHighlightRow,
  createEmptyMetadataRow,
  createEmptyWorkExperienceRow,
  toSyncWorkExperiencesPayload,
  WORK_EXPERIENCE_LIMITS,
  WorkExperiencesFormValidator,
  workExperiencesToFormInput,
} from '@/features/app/features/applicant-profile/validators/work-experiences-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'
import { ApiError } from '@/lib/api.library'

type WorkExperienceErrorKey =
  | 'workExperiences.errors.loadGeneric'
  | 'workExperiences.errors.loadNetwork'
  | 'workExperiences.errors.loadUnauthorized'
  | 'workExperiences.errors.saveGeneric'
  | 'workExperiences.errors.saveNetwork'
  | 'workExperiences.errors.saveUnauthorized'
  | 'workExperiences.errors.tooManyRequests'

interface WorkExperiencesTabPanelProps {
  onDirtyChange: (dirty: boolean) => void
  onFeedback: (message: string, isError?: boolean) => void
}

const validator = new WorkExperiencesFormValidator()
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

function getLoadErrorKey(error: unknown): WorkExperienceErrorKey {
  if (!(error instanceof ApiError)) return 'workExperiences.errors.loadGeneric'
  if (error.isNetworkError) return 'workExperiences.errors.loadNetwork'
  if (error.isUnauthorized) return 'workExperiences.errors.loadUnauthorized'
  return 'workExperiences.errors.loadGeneric'
}

function getSaveErrorKey(error: unknown): WorkExperienceErrorKey {
  if (!(error instanceof ApiError)) return 'workExperiences.errors.saveGeneric'
  if (error.isNetworkError) return 'workExperiences.errors.saveNetwork'
  if (error.isUnauthorized) return 'workExperiences.errors.saveUnauthorized'
  if (error.status === 429) return 'workExperiences.errors.tooManyRequests'
  return 'workExperiences.errors.saveGeneric'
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
  items: WorkExperiencesFormInput['items'],
): string[] {
  const keys: string[] = []
  for (const field of Object.keys(errors)) {
    const match = ITEM_ERROR_INDEX_PATTERN.exec(field)
    if (!match) continue
    const idx = Number(match[1])
    const row = items[idx]
    if (row) keys.push(row._key)
  }
  return keys
}

/**
 * Work Experience tab panel for `/app/profile`.
 *
 * Manages the full list of work experiences via atomic sync
 * (`GET`/`PUT /applicant-profiles/me/work-experiences`), supporting
 * collapsible cards, keyboard-accessible reordering, highlights, metadata,
 * validation, discard, and save.
 */
export function WorkExperiencesTabPanel({
  onDirtyChange,
  onFeedback,
}: Readonly<WorkExperiencesTabPanelProps>) {
  const { t } = useTranslation('applicantProfile')
  const {
    data: experiences,
    isPending,
    isError,
    error: loadError,
    refetch,
  } = useWorkExperiences()
  const syncMutation = useSyncWorkExperiences()

  const [form, setForm] = useState<WorkExperiencesFormInput | null>(null)
  const [baseline, setBaseline] = useState<WorkExperiencesFormInput | null>(
    null,
  )
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set())
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  const errorAlertRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (experiences && form === null) {
      const initial = workExperiencesToFormInput(experiences)
      setForm(initial)
      setBaseline(initial)
    }
  }, [experiences, form])

  const isDirty = useMemo(() => {
    if (!form || !baseline) return false
    return (
      JSON.stringify(toSyncWorkExperiencesPayload(form)) !==
      JSON.stringify(toSyncWorkExperiencesPayload(baseline))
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

  function handleAddExperience() {
    const newRow = createEmptyWorkExperienceRow()
    setForm((prev) => (prev ? { items: [...prev.items, newRow] } : prev))
    setExpandedKeys((prev) => new Set(prev).add(newRow._key))
    clearFieldError('items')
    setFormError(null)
  }

  function handleRemoveExperience(index: number) {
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

  function handleMoveExperience(index: number, direction: -1 | 1) {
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
    field: WorkExperienceScalarField,
    value: string,
  ) {
    setForm((prev) => {
      if (!prev) return prev
      const nextItems = prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      )
      return { items: nextItems }
    })
    clearFieldError(`items.${index}.${field}`)
    if (field === 'startDate') {
      clearFieldError(`items.${index}.endDate`)
    }
    setFormError(null)
  }

  function handleIsCurrentChange(index: number, checked: boolean) {
    setForm((prev) => {
      if (!prev) return prev
      const nextItems = prev.items.map((item, i) =>
        i === index
          ? {
              ...item,
              isCurrent: checked,
              endDate: checked ? '' : item.endDate,
            }
          : item,
      )
      return { items: nextItems }
    })
    clearFieldError(`items.${index}.endDate`)
    clearFieldError(`items.${index}.isCurrent`)
    setFormError(null)
  }

  function handleAddHighlight(index: number) {
    setForm((prev) => {
      if (!prev) return prev
      const nextItems = prev.items.map((item, i) =>
        i === index
          ? {
              ...item,
              highlights: [...item.highlights, createEmptyHighlightRow()],
            }
          : item,
      )
      return { items: nextItems }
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
      const nextItems = prev.items.map((item, i) => {
        if (i !== index) return item
        return {
          ...item,
          highlights: item.highlights.map((h, hi) =>
            hi === highlightIndex ? { ...h, value } : h,
          ),
        }
      })
      return { items: nextItems }
    })
    clearFieldError(`items.${index}.highlights.${highlightIndex}.value`)
    setFormError(null)
  }

  function handleRemoveHighlight(index: number, highlightIndex: number) {
    setForm((prev) => {
      if (!prev) return prev
      const nextItems = prev.items.map((item, i) => {
        if (i !== index) return item
        return {
          ...item,
          highlights: item.highlights.filter((_, hi) => hi !== highlightIndex),
        }
      })
      return { items: nextItems }
    })
    setFieldErrors((prev) =>
      stripErrorsWithPrefix(prev, `items.${index}.highlights`),
    )
    setFormError(null)
  }

  function handleAddMetadata(index: number) {
    setForm((prev) => {
      if (!prev) return prev
      const nextItems = prev.items.map((item, i) =>
        i === index
          ? {
              ...item,
              metadata: [...item.metadata, createEmptyMetadataRow()],
            }
          : item,
      )
      return { items: nextItems }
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
      const nextItems = prev.items.map((item, i) => {
        if (i !== index) return item
        return {
          ...item,
          metadata: item.metadata.map((m, mi) =>
            mi === metaIndex ? { ...m, [field]: value } : m,
          ),
        }
      })
      return { items: nextItems }
    })
    clearFieldError(`items.${index}.metadata.${metaIndex}.${field}`)
    setFormError(null)
  }

  function handleRemoveMetadata(index: number, metaIndex: number) {
    setForm((prev) => {
      if (!prev) return prev
      const nextItems = prev.items.map((item, i) => {
        if (i !== index) return item
        return {
          ...item,
          metadata: item.metadata.filter((_, mi) => mi !== metaIndex),
        }
      })
      return { items: nextItems }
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
      setFormError(t('workExperiences.errors.validationSummary'))
      focusErrorBanner()
      return
    }

    setFieldErrors({})
    const payload = toSyncWorkExperiencesPayload(validation.data)

    try {
      const synced = await syncMutation.mutateAsync(payload)
      const nextForm = workExperiencesToFormInput(synced)
      setForm(nextForm)
      setBaseline(nextForm)
      onFeedback(t('workExperiences.feedback.saved'))
    } catch (error) {
      if (error instanceof ApiError && error.isValidationError) {
        const mapped = mapApiValidationDetails(error)
        setFieldErrors(mapped)
        expandKeys(collectInvalidItemKeys(mapped, form.items))
        setFormError(t('workExperiences.errors.validationSummary'))
      } else {
        setFormError(t(getSaveErrorKey(error)))
      }
      focusErrorBanner()
    }
  }

  if (isPending || (experiences && !form)) {
    return (
      <Box
        role="status"
        aria-label={t('workExperiences.loading')}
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

  const atLimit = form.items.length >= WORK_EXPERIENCE_LIMITS.maxItems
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
                id="work-experiences-section-heading"
                variant="subtitle1"
                component="h2"
                sx={{ fontWeight: 600 }}
              >
                {t('workExperiences.heading')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t('workExperiences.count', {
                  count: form.items.length,
                  max: WORK_EXPERIENCE_LIMITS.maxItems,
                })}
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {t('workExperiences.subtitle')}
            </Typography>
          </Box>

          <Button
            type="button"
            variant="outlined"
            size="small"
            startIcon={<AddOutlinedIcon />}
            onClick={handleAddExperience}
            disabled={isSaving || atLimit}
            sx={{ flexShrink: 0 }}
          >
            {t('workExperiences.add')}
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
            <WorkOutlineRoundedIcon
              color="action"
              sx={{ fontSize: 40, mb: 1 }}
              aria-hidden="true"
            />
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('workExperiences.empty')}
            </Typography>
            <Button
              type="button"
              variant="contained"
              size="small"
              startIcon={<AddOutlinedIcon />}
              onClick={handleAddExperience}
              disabled={isSaving}
            >
              {t('workExperiences.emptyCta')}
            </Button>
          </Box>
        ) : (
          <Stack spacing={2}>
            {form.items.map((item, index) => (
              <WorkExperienceCard
                key={item._key}
                item={item}
                index={index}
                totalCount={form.items.length}
                expanded={expandedKeys.has(item._key)}
                errors={fieldErrors}
                disabled={isSaving}
                onToggleExpand={() => handleToggleExpand(item._key)}
                onMoveUp={() => handleMoveExperience(index, -1)}
                onMoveDown={() => handleMoveExperience(index, 1)}
                onRemove={() => handleRemoveExperience(index)}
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
            {t('workExperiences.limitReached', {
              max: WORK_EXPERIENCE_LIMITS.maxItems,
            })}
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

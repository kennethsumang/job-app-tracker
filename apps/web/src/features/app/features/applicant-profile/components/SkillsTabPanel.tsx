import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  type SkillOption,
  SkillQuickAddBar,
} from '@/features/app/features/applicant-profile/components/SkillQuickAddBar'
import { SkillRowItem } from '@/features/app/features/applicant-profile/components/SkillRowItem'
import {
  DEFAULT_SKILL_CATEGORIES,
  getSuggestedCategoryForSkill,
  SKILL_SUGGESTIONS,
} from '@/features/app/features/applicant-profile/data/skill-suggestions'
import {
  useSkills,
  useSyncSkills,
} from '@/features/app/features/applicant-profile/hooks/use-skills'
import type {
  FormSkillRow,
  SkillProficiency,
  SkillsFormInput,
} from '@/features/app/features/applicant-profile/types'
import {
  createSkillRow,
  SKILL_LIMITS,
  SkillsFormValidator,
  skillsToFormInput,
  toSyncSkillsPayload,
} from '@/features/app/features/applicant-profile/validators/skills-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'
import { ApiError } from '@/lib/api.library'

type SkillErrorKey =
  | 'skills.errors.loadGeneric'
  | 'skills.errors.loadNetwork'
  | 'skills.errors.loadUnauthorized'
  | 'skills.errors.saveGeneric'
  | 'skills.errors.saveNetwork'
  | 'skills.errors.saveUnauthorized'
  | 'skills.errors.tooManyRequests'

interface SkillsTabPanelProps {
  onDirtyChange: (dirty: boolean) => void
  onFeedback: (message: string, isError?: boolean) => void
}

interface GroupedSkillEntry {
  row: FormSkillRow
  index: number
}

interface SkillCategoryGroup {
  category: string
  entries: GroupedSkillEntry[]
}

interface ParsedBatchSkillsResult {
  newRows: FormSkillRow[]
  skippedDuplicates: number
  skippedTooLong: number
  skippedLimit: number
}

const validator = new SkillsFormValidator()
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

function getLoadErrorKey(error: unknown): SkillErrorKey {
  if (!(error instanceof ApiError)) return 'skills.errors.loadGeneric'
  if (error.isNetworkError) return 'skills.errors.loadNetwork'
  if (error.isUnauthorized) return 'skills.errors.loadUnauthorized'
  return 'skills.errors.loadGeneric'
}

function getSaveErrorKey(error: unknown): SkillErrorKey {
  if (!(error instanceof ApiError)) return 'skills.errors.saveGeneric'
  if (error.isNetworkError) return 'skills.errors.saveNetwork'
  if (error.isUnauthorized) return 'skills.errors.saveUnauthorized'
  if (error.status === 429) return 'skills.errors.tooManyRequests'
  return 'skills.errors.saveGeneric'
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

function findFirstInvalidItemKey(
  errors: ValidationErrors,
  items: FormSkillRow[],
): string | null {
  for (const field of Object.keys(errors)) {
    const match = ITEM_ERROR_INDEX_PATTERN.exec(field)
    if (!match) continue
    const row = items[Number(match[1])]
    if (row) return row._key
  }
  return null
}

function parseBatchSkillsInput(
  rawInput: string,
  existingLowerNames: Set<string>,
  remainingSlots: number,
  fallbackCategory: string,
  proficiency: SkillProficiency | '',
): ParsedBatchSkillsResult {
  const parts = rawInput
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0)

  const seenLower = new Set(existingLowerNames)
  const newRows: FormSkillRow[] = []
  let skippedDuplicates = 0
  let skippedTooLong = 0
  let skippedLimit = 0

  for (const part of parts) {
    if (part.length > SKILL_LIMITS.nameMax) {
      skippedTooLong += 1
      continue
    }
    const lower = part.toLowerCase()
    if (seenLower.has(lower)) {
      skippedDuplicates += 1
      continue
    }
    if (newRows.length >= remainingSlots) {
      skippedLimit += 1
      continue
    }

    const category =
      fallbackCategory.trim() || getSuggestedCategoryForSkill(part) || ''
    seenLower.add(lower)
    newRows.push(createSkillRow(part, category, proficiency))
  }

  return { newRows, skippedDuplicates, skippedTooLong, skippedLimit }
}

function groupSkillsByCategory(items: FormSkillRow[]): SkillCategoryGroup[] {
  const groups = new Map<string, GroupedSkillEntry[]>()
  const uncategorized: GroupedSkillEntry[] = []

  items.forEach((row, index) => {
    const trimmedCategory = row.category.trim()
    if (!trimmedCategory) {
      uncategorized.push({ row, index })
      return
    }
    const existing = groups.get(trimmedCategory)
    if (existing) {
      existing.push({ row, index })
    } else {
      groups.set(trimmedCategory, [{ row, index }])
    }
  })

  const ordered: SkillCategoryGroup[] = Array.from(groups.entries()).map(
    ([category, entries]) => ({ category, entries }),
  )

  if (uncategorized.length > 0) {
    ordered.push({ category: '', entries: uncategorized })
  }

  return ordered
}

function buildExistingLowerNames(items: FormSkillRow[]): Set<string> {
  const set = new Set<string>()
  for (const item of items) {
    const normalized = item.name.trim().toLowerCase()
    if (normalized) set.add(normalized)
  }
  return set
}

function buildAvailableSkillOptions(
  existingLowerNames: Set<string>,
): SkillOption[] {
  return SKILL_SUGGESTIONS.filter(
    (item) => !existingLowerNames.has(item.name.toLowerCase()),
  ).map((item) => ({
    label: item.name,
    value: item.name,
    category: item.category,
  }))
}

function buildCategoryOptions(items: FormSkillRow[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const cat of DEFAULT_SKILL_CATEGORIES) {
    seen.add(cat.toLowerCase())
    result.push(cat)
  }
  for (const item of items) {
    const trimmed = item.category.trim()
    if (trimmed && !seen.has(trimmed.toLowerCase())) {
      seen.add(trimmed.toLowerCase())
      result.push(trimmed)
    }
  }
  return result
}

/**
 * Skills tab panel for `/app/profile`.
 *
 * Manages the full list of skills via atomic sync
 * (`GET`/`PUT /applicant-profiles/me/skills`), supporting curated suggestions,
 * free-text custom skills, custom or preset categories, optional proficiency,
 * comma-separated batch entry, inline editing, keyboard-accessible reordering,
 * validation, discard, and save.
 */
export function SkillsTabPanel({
  onDirtyChange,
  onFeedback,
}: Readonly<SkillsTabPanelProps>) {
  const { t } = useTranslation('applicantProfile')
  const {
    data: skills,
    isPending,
    isError,
    error: loadError,
    refetch,
  } = useSkills()
  const syncMutation = useSyncSkills()

  const [form, setForm] = useState<SkillsFormInput | null>(null)
  const [baseline, setBaseline] = useState<SkillsFormInput | null>(null)
  const [draftName, setDraftName] = useState('')
  const [draftCategory, setDraftCategory] = useState('')
  const [draftProficiency, setDraftProficiency] = useState<
    SkillProficiency | ''
  >('')
  const [draftNote, setDraftNote] = useState<string | null>(null)
  const [editingKey, setEditingKey] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  const errorAlertRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (skills && form === null) {
      const initial = skillsToFormInput(skills)
      setForm(initial)
      setBaseline(initial)
    }
  }, [skills, form])

  const isDirty = useMemo(() => {
    if (!form || !baseline) return false
    return (
      JSON.stringify(toSyncSkillsPayload(form)) !==
      JSON.stringify(toSyncSkillsPayload(baseline))
    )
  }, [form, baseline])

  useEffect(() => {
    onDirtyChange(isDirty)
    return () => onDirtyChange(false)
  }, [isDirty, onDirtyChange])

  const existingLowerNames = useMemo(
    () => buildExistingLowerNames(form?.items ?? []),
    [form],
  )

  const availableSkillOptions = useMemo(
    () => buildAvailableSkillOptions(existingLowerNames),
    [existingLowerNames],
  )

  const categoryOptions = useMemo(
    () => buildCategoryOptions(form?.items ?? []),
    [form],
  )

  const groupedSkills = useMemo(
    () => groupSkillsByCategory(form?.items ?? []),
    [form],
  )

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

  function applyValidationFailure(
    errors: ValidationErrors,
    items: FormSkillRow[],
  ) {
    setFieldErrors(errors)
    const firstInvalidKey = findFirstInvalidItemKey(errors, items)
    if (firstInvalidKey) setEditingKey(firstInvalidKey)
    setFormError(t('skills.errors.validationSummary'))
    focusErrorBanner()
  }

  function resolveBatchNotice(result: ParsedBatchSkillsResult): string | null {
    if (result.skippedTooLong > 0) {
      return t('skills.draftNotices.tooLong', { max: SKILL_LIMITS.nameMax })
    }
    if (result.skippedLimit > 0) {
      return t('skills.draftNotices.limitReached', {
        max: SKILL_LIMITS.maxItems,
      })
    }
    if (result.skippedDuplicates > 0 && result.newRows.length === 0) {
      return t('skills.draftNotices.alreadyAdded')
    }
    if (result.skippedDuplicates > 0) {
      return t('skills.draftNotices.duplicatesSkipped', {
        count: result.skippedDuplicates,
      })
    }
    return null
  }

  function addSkillsFromRawInput(
    rawInput: string,
    explicitCategory?: string,
  ) {
    if (!form) return

    const result = parseBatchSkillsInput(
      rawInput,
      existingLowerNames,
      SKILL_LIMITS.maxItems - form.items.length,
      explicitCategory ?? draftCategory,
      draftProficiency,
    )

    if (result.newRows.length > 0) {
      setForm((prev) =>
        prev ? { items: [...prev.items, ...result.newRows] } : prev,
      )
      clearFieldError('items')
      setFormError(null)
    }

    setDraftName('')
    setDraftNote(resolveBatchNotice(result))
  }

  function handleRemoveSkill(index: number) {
    setForm((prev) => {
      if (!prev) return prev
      const removed = prev.items[index]
      if (removed && editingKey === removed._key) {
        setEditingKey(null)
      }
      return { items: prev.items.filter((_, i) => i !== index) }
    })
    setFieldErrors((prev) => stripErrorsWithPrefix(prev, 'items'))
    setFormError(null)
    setDraftNote(null)
  }

  function handleMoveSkill(index: number, direction: -1 | 1) {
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

  function handleRowFieldChange(
    index: number,
    field: 'name' | 'category' | 'proficiency',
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
    setFormError(null)
  }

  function handleDiscardChanges() {
    if (!baseline) return
    setForm(baseline)
    setEditingKey(null)
    setDraftName('')
    setDraftCategory('')
    setDraftProficiency('')
    setDraftNote(null)
    setFieldErrors({})
    setFormError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form || isSaving) return

    setFormError(null)
    setDraftNote(null)

    const validation = validator.validate(form)
    if (!validation.success) {
      applyValidationFailure(validation.errors, form.items)
      return
    }

    setFieldErrors({})
    const payload = toSyncSkillsPayload(validation.data)

    try {
      const synced = await syncMutation.mutateAsync(payload)
      const nextForm = skillsToFormInput(synced)
      setForm(nextForm)
      setBaseline(nextForm)
      setEditingKey(null)
      onFeedback(t('skills.feedback.saved'))
    } catch (error) {
      if (error instanceof ApiError && error.isValidationError) {
        applyValidationFailure(mapApiValidationDetails(error), form.items)
        return
      }
      setFormError(t(getSaveErrorKey(error)))
      focusErrorBanner()
    }
  }

  if (isPending || (skills && !form)) {
    return (
      <Box
        role="status"
        aria-label={t('skills.loading')}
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

  const atLimit = form.items.length >= SKILL_LIMITS.maxItems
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
        <Box sx={{ mb: 2.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography
              id="skills-section-heading"
              variant="subtitle1"
              component="h2"
              sx={{ fontWeight: 600 }}
            >
              {t('skills.heading')}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {t('skills.count', {
                count: form.items.length,
                max: SKILL_LIMITS.maxItems,
              })}
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t('skills.subtitle')}
          </Typography>
        </Box>

        <SkillQuickAddBar
          draftName={draftName}
          draftCategory={draftCategory}
          draftProficiency={draftProficiency}
          draftNote={draftNote}
          disabled={isSaving || atLimit}
          availableSkillOptions={availableSkillOptions}
          existingLowerNames={existingLowerNames}
          categoryOptions={categoryOptions}
          onDraftNameChange={(value) => {
            setDraftName(value)
            setDraftNote(null)
          }}
          onDraftCategoryChange={setDraftCategory}
          onDraftProficiencyChange={setDraftProficiency}
          onAddSkills={addSkillsFromRawInput}
        />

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
            <PsychologyOutlinedIcon
              color="action"
              sx={{ fontSize: 40, mb: 1 }}
              aria-hidden="true"
            />
            <Typography variant="body2" color="text.secondary">
              {t('skills.empty')}
            </Typography>
          </Box>
        ) : (
          <Stack spacing={2.5} divider={<Divider flexItem />}>
            {groupedSkills.map((group) => (
              <Box key={group.category || '__uncategorized'}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 1,
                    mb: 1.25,
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    component="h3"
                    sx={{ fontWeight: 600 }}
                  >
                    {group.category || t('skills.uncategorized')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ({group.entries.length})
                  </Typography>
                </Box>

                <Stack spacing={1}>
                  {group.entries.map(({ row, index }) => (
                    <SkillRowItem
                      key={row._key}
                      row={row}
                      index={index}
                      totalCount={form.items.length}
                      isEditing={editingKey === row._key}
                      disabled={isSaving}
                      categoryOptions={categoryOptions}
                      errors={fieldErrors}
                      onMoveUp={() => handleMoveSkill(index, -1)}
                      onMoveDown={() => handleMoveSkill(index, 1)}
                      onStartEdit={() => setEditingKey(row._key)}
                      onDoneEdit={() => setEditingKey(null)}
                      onRemove={() => handleRemoveSkill(index)}
                      onFieldChange={(field, value) =>
                        handleRowFieldChange(index, field, value)
                      }
                    />
                  ))}
                </Stack>
              </Box>
            ))}
          </Stack>
        )}

        {atLimit ? (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 1.5 }}
          >
            {t('skills.limitReached', { max: SKILL_LIMITS.maxItems })}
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

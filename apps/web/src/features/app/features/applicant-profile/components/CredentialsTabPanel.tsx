import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined'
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
  CredentialCard,
  type CredentialScalarField,
} from '@/features/app/features/applicant-profile/components/CredentialCard'
import {
  useCredentials,
  useSyncCredentials,
} from '@/features/app/features/applicant-profile/hooks/use-credentials'
import type { CredentialsFormInput } from '@/features/app/features/applicant-profile/types'
import {
  CREDENTIAL_LIMITS,
  CredentialsFormValidator,
  createEmptyCredentialRow,
  credentialsToFormInput,
  toSyncCredentialsPayload,
} from '@/features/app/features/applicant-profile/validators/credentials-form.validator'
import { createEmptyMetadataRow } from '@/features/app/features/applicant-profile/validators/work-experiences-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'
import { ApiError } from '@/lib/api.library'

type CredentialErrorKey =
  | 'credentials.errors.loadGeneric'
  | 'credentials.errors.loadNetwork'
  | 'credentials.errors.loadUnauthorized'
  | 'credentials.errors.saveGeneric'
  | 'credentials.errors.saveNetwork'
  | 'credentials.errors.saveUnauthorized'
  | 'credentials.errors.tooManyRequests'

interface CredentialsTabPanelProps {
  onDirtyChange: (dirty: boolean) => void
  onFeedback: (message: string, isError?: boolean) => void
}

const validator = new CredentialsFormValidator()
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

function getLoadErrorKey(error: unknown): CredentialErrorKey {
  if (!(error instanceof ApiError)) return 'credentials.errors.loadGeneric'
  if (error.isNetworkError) return 'credentials.errors.loadNetwork'
  if (error.isUnauthorized) return 'credentials.errors.loadUnauthorized'
  return 'credentials.errors.loadGeneric'
}

function getSaveErrorKey(error: unknown): CredentialErrorKey {
  if (!(error instanceof ApiError)) return 'credentials.errors.saveGeneric'
  if (error.isNetworkError) return 'credentials.errors.saveNetwork'
  if (error.isUnauthorized) return 'credentials.errors.saveUnauthorized'
  if (error.status === 429) return 'credentials.errors.tooManyRequests'
  return 'credentials.errors.saveGeneric'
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
  items: CredentialsFormInput['items'],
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
 * Credentials (Certifications & Licenses) tab panel for `/app/profile`.
 *
 * Manages the full list of credentials via atomic sync
 * (`GET`/`PUT /applicant-profiles/me/credentials`), supporting collapsible
 * cards, keyboard-accessible reordering, metadata, validation, discard, and save.
 */
export function CredentialsTabPanel({
  onDirtyChange,
  onFeedback,
}: Readonly<CredentialsTabPanelProps>) {
  const { t } = useTranslation('applicantProfile')
  const {
    data: credentials,
    isPending,
    isError,
    error: loadError,
    refetch,
  } = useCredentials()
  const syncMutation = useSyncCredentials()

  const [form, setForm] = useState<CredentialsFormInput | null>(null)
  const [baseline, setBaseline] = useState<CredentialsFormInput | null>(null)
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set())
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({})
  const [formError, setFormError] = useState<string | null>(null)

  const errorAlertRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (credentials && form === null) {
      const initial = credentialsToFormInput(credentials)
      setForm(initial)
      setBaseline(initial)
    }
  }, [credentials, form])

  const isDirty = useMemo(() => {
    if (!form || !baseline) return false
    return (
      JSON.stringify(toSyncCredentialsPayload(form)) !==
      JSON.stringify(toSyncCredentialsPayload(baseline))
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

  function handleAddCredential() {
    const newRow = createEmptyCredentialRow()
    setForm((prev) => (prev ? { items: [...prev.items, newRow] } : prev))
    setExpandedKeys((prev) => new Set(prev).add(newRow._key))
    clearFieldError('items')
    setFormError(null)
  }

  function handleRemoveCredential(index: number) {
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

  function handleMoveCredential(index: number, direction: -1 | 1) {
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
    field: CredentialScalarField,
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
    if (field === 'issuedAt') clearFieldError(`items.${index}.expiresAt`)
    setFormError(null)
  }

  function handleDoesNotExpireChange(index: number, checked: boolean) {
    setForm((prev) => {
      if (!prev) return prev
      return {
        items: prev.items.map((item, i) =>
          i === index
            ? {
                ...item,
                doesNotExpire: checked,
                expiresAt: checked ? '' : item.expiresAt,
              }
            : item,
        ),
      }
    })
    clearFieldError(`items.${index}.expiresAt`)
    clearFieldError(`items.${index}.doesNotExpire`)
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
      setFormError(t('credentials.errors.validationSummary'))
      focusErrorBanner()
      return
    }

    setFieldErrors({})
    const payload = toSyncCredentialsPayload(validation.data)

    try {
      const synced = await syncMutation.mutateAsync(payload)
      const nextForm = credentialsToFormInput(synced)
      setForm(nextForm)
      setBaseline(nextForm)
      onFeedback(t('credentials.feedback.saved'))
    } catch (error) {
      if (error instanceof ApiError && error.isValidationError) {
        const mapped = mapApiValidationDetails(error)
        setFieldErrors(mapped)
        expandKeys(collectInvalidItemKeys(mapped, form.items))
        setFormError(t('credentials.errors.validationSummary'))
      } else {
        setFormError(t(getSaveErrorKey(error)))
      }
      focusErrorBanner()
    }
  }

  if (isPending || (credentials && !form)) {
    return (
      <Box
        role="status"
        aria-label={t('credentials.loading')}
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

  const atLimit = form.items.length >= CREDENTIAL_LIMITS.maxItems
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
                id="credentials-section-heading"
                variant="subtitle1"
                component="h2"
                sx={{ fontWeight: 600 }}
              >
                {t('credentials.heading')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t('credentials.count', {
                  count: form.items.length,
                  max: CREDENTIAL_LIMITS.maxItems,
                })}
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {t('credentials.subtitle')}
            </Typography>
          </Box>

          <Button
            type="button"
            variant="outlined"
            size="small"
            startIcon={<AddOutlinedIcon />}
            onClick={handleAddCredential}
            disabled={isSaving || atLimit}
            sx={{ flexShrink: 0 }}
          >
            {t('credentials.add')}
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
            <VerifiedOutlinedIcon
              color="action"
              sx={{ fontSize: 40, mb: 1 }}
              aria-hidden="true"
            />
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {t('credentials.empty')}
            </Typography>
            <Button
              type="button"
              variant="contained"
              size="small"
              startIcon={<AddOutlinedIcon />}
              onClick={handleAddCredential}
              disabled={isSaving}
            >
              {t('credentials.emptyCta')}
            </Button>
          </Box>
        ) : (
          <Stack spacing={2}>
            {form.items.map((item, index) => (
              <CredentialCard
                key={item._key}
                item={item}
                index={index}
                totalCount={form.items.length}
                expanded={expandedKeys.has(item._key)}
                errors={fieldErrors}
                disabled={isSaving}
                onToggleExpand={() => handleToggleExpand(item._key)}
                onMoveUp={() => handleMoveCredential(index, -1)}
                onMoveDown={() => handleMoveCredential(index, 1)}
                onRemove={() => handleRemoveCredential(index)}
                onFieldChange={(field, value) =>
                  handleScalarChange(index, field, value)
                }
                onDoesNotExpireChange={(checked) =>
                  handleDoesNotExpireChange(index, checked)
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
            {t('credentials.limitReached', { max: CREDENTIAL_LIMITS.maxItems })}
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

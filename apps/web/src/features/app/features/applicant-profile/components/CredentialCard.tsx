import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined'
import ArrowUpwardOutlinedIcon from '@mui/icons-material/ArrowUpwardOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ExpandLessOutlinedIcon from '@mui/icons-material/ExpandLessOutlined'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Chip from '@mui/material/Chip'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type {
  FormCredentialRow,
  FormMetadataRow,
} from '@/features/app/features/applicant-profile/types'
import { isSafeHttpUrl } from '@/features/app/features/applicant-profile/validators/applicant-profile-form.validator'
import {
  CREDENTIAL_LIMITS,
  CREDENTIAL_TYPES,
} from '@/features/app/features/applicant-profile/validators/credentials-form.validator'
import { isValidIsoDateOnly } from '@/features/app/features/applicant-profile/validators/work-experiences-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'

export type CredentialScalarField =
  | 'type'
  | 'name'
  | 'issuingOrganization'
  | 'credentialId'
  | 'credentialUrl'
  | 'issuedAt'
  | 'expiresAt'

interface CredentialCardProps {
  item: FormCredentialRow
  index: number
  totalCount: number
  expanded: boolean
  errors: ValidationErrors
  disabled: boolean
  onToggleExpand: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
  onFieldChange: (field: CredentialScalarField, value: string) => void
  onDoesNotExpireChange: (checked: boolean) => void
  onAddMetadata: () => void
  onMetadataChange: (
    metaIndex: number,
    field: 'key' | 'value',
    value: string,
  ) => void
  onRemoveMetadata: (metaIndex: number) => void
}

function formatIsoMonthYear(isoDate: string, locale: string): string | null {
  if (!isValidIsoDateOnly(isoDate)) return null
  const [year, month, day] = isoDate.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

function buildEntryLabel(
  item: FormCredentialRow,
  index: number,
  untitledFallback: string,
): string {
  const name = item.name.trim()
  const org = item.issuingOrganization.trim()
  if (name && org) return `${name} · ${org}`
  return name || org || `${untitledFallback} ${index + 1}`
}

function buildExpiryLabel(
  item: FormCredentialRow,
  locale: string,
  noExpirationLabel: string,
  formatExpires: (date: string) => string,
): string | null {
  if (item.doesNotExpire) return noExpirationLabel
  const formatted = formatIsoMonthYear(item.expiresAt, locale)
  return formatted ? formatExpires(formatted) : null
}

interface CredentialMetadataSectionProps {
  index: number
  prefix: string
  entryLabel: string
  metadata: FormMetadataRow[]
  errors: ValidationErrors
  disabled: boolean
  onAdd: () => void
  onChange: (metaIndex: number, field: 'key' | 'value', value: string) => void
  onRemove: (metaIndex: number) => void
}

function CredentialMetadataSection({
  index,
  prefix,
  entryLabel,
  metadata,
  errors,
  disabled,
  onAdd,
  onChange,
  onRemove,
}: Readonly<CredentialMetadataSectionProps>) {
  const { t } = useTranslation('applicantProfile')
  const arrayError = errors[`${prefix}.metadata`]?.[0]
  const atLimit = metadata.length >= CREDENTIAL_LIMITS.maxMetadataEntries

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          mb: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {t('credentials.metadata.heading')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('credentials.metadata.count', {
              count: metadata.length,
              max: CREDENTIAL_LIMITS.maxMetadataEntries,
            })}
          </Typography>
        </Box>

        <Button
          type="button"
          size="small"
          startIcon={<AddOutlinedIcon />}
          onClick={onAdd}
          disabled={disabled || atLimit}
        >
          {t('credentials.metadata.add')}
        </Button>
      </Box>

      {arrayError ? (
        <Typography variant="body2" color="error" role="alert" sx={{ mb: 1 }}>
          {arrayError}
        </Typography>
      ) : null}

      {metadata.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('credentials.metadata.empty')}
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {metadata.map((entry, mIndex) => {
            const keyError = errors[`${prefix}.metadata.${mIndex}.key`]?.[0]
            const valueError = errors[`${prefix}.metadata.${mIndex}.value`]?.[0]

            return (
              <Box
                key={entry._key}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: '1fr 1.6fr auto',
                  },
                  gap: 1.5,
                  alignItems: 'start',
                }}
              >
                <TextField
                  id={`credential-${index}-meta-key-${mIndex}`}
                  label={t('credentials.metadata.key')}
                  placeholder={t('credentials.metadata.keyPlaceholder')}
                  value={entry.key}
                  onChange={(e) => onChange(mIndex, 'key', e.target.value)}
                  error={Boolean(keyError)}
                  helperText={keyError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: { maxLength: CREDENTIAL_LIMITS.metadataKeyMax },
                  }}
                />

                <TextField
                  id={`credential-${index}-meta-value-${mIndex}`}
                  label={t('credentials.metadata.value')}
                  placeholder={t('credentials.metadata.valuePlaceholder')}
                  value={entry.value}
                  onChange={(e) => onChange(mIndex, 'value', e.target.value)}
                  error={Boolean(valueError)}
                  helperText={valueError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      maxLength: CREDENTIAL_LIMITS.metadataValueMax,
                    },
                  }}
                />

                <IconButton
                  type="button"
                  size="small"
                  color="error"
                  onClick={() => onRemove(mIndex)}
                  disabled={disabled}
                  aria-label={t('credentials.metadata.removeAria', {
                    index: mIndex + 1,
                    entry: entryLabel,
                  })}
                  sx={{ mt: 0.25 }}
                >
                  <DeleteOutlineOutlinedIcon fontSize="small" />
                </IconButton>
              </Box>
            )
          })}
        </Stack>
      )}

      {atLimit ? (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', mt: 1 }}
        >
          {t('credentials.metadata.limitReached', {
            max: CREDENTIAL_LIMITS.maxMetadataEntries,
          })}
        </Typography>
      ) : null}
    </Box>
  )
}

/**
 * Collapsible card representing a single certification or license entry.
 */
export function CredentialCard({
  item,
  index,
  totalCount,
  expanded,
  errors,
  disabled,
  onToggleExpand,
  onMoveUp,
  onMoveDown,
  onRemove,
  onFieldChange,
  onDoesNotExpireChange,
  onAddMetadata,
  onMetadataChange,
  onRemoveMetadata,
}: Readonly<CredentialCardProps>) {
  const { t, i18n } = useTranslation('applicantProfile')

  const prefix = `items.${index}`
  const hasCardError = Object.keys(errors).some(
    (key) => key === prefix || key.startsWith(`${prefix}.`),
  )
  const entryLabel = buildEntryLabel(
    item,
    index,
    t('credentials.untitledEntry'),
  )
  const bodyId = `credential-panel-${item._key}`
  const safeUrl = isSafeHttpUrl(item.credentialUrl)
    ? item.credentialUrl.trim()
    : null

  const issuedFormatted = formatIsoMonthYear(item.issuedAt, i18n.language)
  const expiryLabel = buildExpiryLabel(
    item,
    i18n.language,
    t('credentials.noExpiration'),
    (date) => t('credentials.expiresPrefix', { date }),
  )

  const typeError = errors[`${prefix}.type`]?.[0]
  const nameError = errors[`${prefix}.name`]?.[0]
  const orgError = errors[`${prefix}.issuingOrganization`]?.[0]
  const credentialIdError = errors[`${prefix}.credentialId`]?.[0]
  const credentialUrlError = errors[`${prefix}.credentialUrl`]?.[0]
  const issuedAtError = errors[`${prefix}.issuedAt`]?.[0]
  const expiresAtError = errors[`${prefix}.expiresAt`]?.[0]

  return (
    <Paper
      component="article"
      aria-labelledby={`credential-heading-${item._key}`}
      variant="outlined"
      sx={{
        borderRadius: 2,
        borderColor: hasCardError ? 'error.main' : 'divider',
        overflow: 'hidden',
      }}
    >
      {/* Card Header */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          px: { xs: 2, sm: 2.5 },
          py: 1.5,
          bgcolor: expanded ? 'action.hover' : 'transparent',
        }}
      >
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography
            id={`credential-heading-${item._key}`}
            variant="subtitle1"
            component="h3"
            sx={{ fontWeight: 600, wordBreak: 'break-word' }}
          >
            {entryLabel}
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1,
              mt: 0.5,
            }}
          >
            <Chip
              size="small"
              variant="outlined"
              label={t(`credentials.types.${item.type}`)}
            />
            {issuedFormatted ? (
              <Typography variant="caption" color="text.secondary">
                {t('credentials.issuedPrefix', { date: issuedFormatted })}
              </Typography>
            ) : null}
            {expiryLabel ? (
              <Typography variant="caption" color="text.secondary">
                • {expiryLabel}
              </Typography>
            ) : null}
          </Box>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            flexShrink: 0,
          }}
        >
          {safeUrl ? (
            <IconButton
              component="a"
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              size="small"
              aria-label={t('credentials.actions.openUrlAria', {
                entry: entryLabel,
              })}
            >
              <OpenInNewOutlinedIcon fontSize="small" />
            </IconButton>
          ) : null}

          <IconButton
            type="button"
            size="small"
            onClick={onMoveUp}
            disabled={disabled || index === 0}
            aria-label={t('credentials.actions.moveUpAria', {
              entry: entryLabel,
            })}
          >
            <ArrowUpwardOutlinedIcon fontSize="small" />
          </IconButton>

          <IconButton
            type="button"
            size="small"
            onClick={onMoveDown}
            disabled={disabled || index === totalCount - 1}
            aria-label={t('credentials.actions.moveDownAria', {
              entry: entryLabel,
            })}
          >
            <ArrowDownwardOutlinedIcon fontSize="small" />
          </IconButton>

          <Button
            type="button"
            size="small"
            variant={expanded ? 'outlined' : 'text'}
            startIcon={
              expanded ? (
                <ExpandLessOutlinedIcon fontSize="small" />
              ) : (
                <EditOutlinedIcon fontSize="small" />
              )
            }
            onClick={onToggleExpand}
            aria-expanded={expanded}
            aria-controls={bodyId}
            aria-label={
              expanded
                ? t('credentials.actions.collapseAria', { entry: entryLabel })
                : t('credentials.actions.expandAria', { entry: entryLabel })
            }
            sx={{ minWidth: 'auto', px: 1 }}
          >
            {expanded ? t('actions.done') : t('actions.edit')}
          </Button>

          <IconButton
            type="button"
            size="small"
            color="error"
            onClick={onRemove}
            disabled={disabled}
            aria-label={t('credentials.actions.removeAria', {
              entry: entryLabel,
            })}
          >
            <DeleteOutlineOutlinedIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* Expandable Editor */}
      <Collapse in={expanded} unmountOnExit={false}>
        <Divider />
        <Box id={bodyId} sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack spacing={2.5}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                gap: 2,
              }}
            >
              <TextField
                id={`credential-type-${index}`}
                select
                label={t('credentials.fields.type')}
                value={item.type}
                onChange={(e) => onFieldChange('type', e.target.value)}
                error={Boolean(typeError)}
                helperText={typeError}
                disabled={disabled}
                required
                size="small"
                fullWidth
              >
                {CREDENTIAL_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>
                    {t(`credentials.types.${type}`)}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id={`credential-name-${index}`}
                label={t('credentials.fields.name')}
                placeholder={t('credentials.fields.namePlaceholder')}
                value={item.name}
                onChange={(e) => onFieldChange('name', e.target.value)}
                error={Boolean(nameError)}
                helperText={nameError}
                disabled={disabled}
                required
                size="small"
                fullWidth
                slotProps={{
                  htmlInput: { maxLength: CREDENTIAL_LIMITS.nameMax },
                }}
              />

              <TextField
                id={`credential-org-${index}`}
                label={t('credentials.fields.issuingOrganization')}
                placeholder={t(
                  'credentials.fields.issuingOrganizationPlaceholder',
                )}
                value={item.issuingOrganization}
                onChange={(e) =>
                  onFieldChange('issuingOrganization', e.target.value)
                }
                error={Boolean(orgError)}
                helperText={orgError}
                disabled={disabled}
                required
                size="small"
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: CREDENTIAL_LIMITS.issuingOrganizationMax,
                  },
                }}
              />

              <TextField
                id={`credential-id-${index}`}
                label={t('credentials.fields.credentialId')}
                placeholder={t('credentials.fields.credentialIdPlaceholder')}
                value={item.credentialId}
                onChange={(e) => onFieldChange('credentialId', e.target.value)}
                error={Boolean(credentialIdError)}
                helperText={credentialIdError}
                disabled={disabled}
                size="small"
                fullWidth
                slotProps={{
                  htmlInput: { maxLength: CREDENTIAL_LIMITS.credentialIdMax },
                }}
              />

              <TextField
                id={`credential-url-${index}`}
                type="url"
                label={t('credentials.fields.credentialUrl')}
                placeholder={t('credentials.fields.credentialUrlPlaceholder')}
                value={item.credentialUrl}
                onChange={(e) => onFieldChange('credentialUrl', e.target.value)}
                error={Boolean(credentialUrlError)}
                helperText={credentialUrlError}
                disabled={disabled}
                size="small"
                fullWidth
                sx={{ gridColumn: { sm: '1 / -1' } }}
                slotProps={{
                  htmlInput: { maxLength: CREDENTIAL_LIMITS.credentialUrlMax },
                }}
              />

              <TextField
                id={`credential-issued-at-${index}`}
                type="date"
                label={t('credentials.fields.issuedAt')}
                value={item.issuedAt}
                onChange={(e) => onFieldChange('issuedAt', e.target.value)}
                error={Boolean(issuedAtError)}
                helperText={issuedAtError}
                disabled={disabled}
                size="small"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <TextField
                id={`credential-expires-at-${index}`}
                type="date"
                label={t('credentials.fields.expiresAt')}
                value={item.doesNotExpire ? '' : item.expiresAt}
                onChange={(e) => onFieldChange('expiresAt', e.target.value)}
                error={Boolean(expiresAtError)}
                helperText={expiresAtError}
                disabled={disabled || item.doesNotExpire}
                size="small"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>

            <FormControlLabel
              control={
                <Checkbox
                  id={`credential-does-not-expire-${index}`}
                  checked={item.doesNotExpire}
                  onChange={(e) => onDoesNotExpireChange(e.target.checked)}
                  disabled={disabled}
                  size="small"
                />
              }
              label={t('credentials.fields.doesNotExpire')}
            />

            <Divider />

            <CredentialMetadataSection
              index={index}
              prefix={prefix}
              entryLabel={entryLabel}
              metadata={item.metadata}
              errors={errors}
              disabled={disabled}
              onAdd={onAddMetadata}
              onChange={onMetadataChange}
              onRemove={onRemoveMetadata}
            />
          </Stack>
        </Box>
      </Collapse>
    </Paper>
  )
}

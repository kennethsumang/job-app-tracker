import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined'
import ArrowUpwardOutlinedIcon from '@mui/icons-material/ArrowUpwardOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ExpandLessOutlinedIcon from '@mui/icons-material/ExpandLessOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Collapse from '@mui/material/Collapse'
import Divider from '@mui/material/Divider'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type {
  FormEducationRow,
  FormHighlightRow,
  FormMetadataRow,
} from '@/features/app/features/applicant-profile/types'
import { EDUCATION_LIMITS } from '@/features/app/features/applicant-profile/validators/educations-form.validator'
import { isValidIsoDateOnly } from '@/features/app/features/applicant-profile/validators/work-experiences-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'

export type EducationScalarField =
  | 'institution'
  | 'program'
  | 'location'
  | 'startDate'
  | 'endDate'
  | 'achievements'

interface EducationCardProps {
  item: FormEducationRow
  index: number
  totalCount: number
  expanded: boolean
  errors: ValidationErrors
  disabled: boolean
  onToggleExpand: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
  onFieldChange: (field: EducationScalarField, value: string) => void
  onIsCurrentChange: (checked: boolean) => void
  onAddHighlight: () => void
  onHighlightChange: (highlightIndex: number, value: string) => void
  onRemoveHighlight: (highlightIndex: number) => void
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
  item: FormEducationRow,
  index: number,
  untitledFallback: string,
): string {
  const program = item.program.trim()
  const institution = item.institution.trim()
  if (program && institution) return `${program} · ${institution}`
  return institution || program || `${untitledFallback} ${index + 1}`
}

function buildDateRangeLabel(
  item: FormEducationRow,
  locale: string,
  presentLabel: string,
): string | null {
  const startFormatted = formatIsoMonthYear(item.startDate, locale)
  const endFormatted = item.isCurrent
    ? presentLabel
    : formatIsoMonthYear(item.endDate, locale)
  if (startFormatted && endFormatted)
    return `${startFormatted} – ${endFormatted}`
  return startFormatted ?? endFormatted ?? null
}

interface EducationHighlightsSectionProps {
  index: number
  prefix: string
  entryLabel: string
  highlights: FormHighlightRow[]
  errors: ValidationErrors
  disabled: boolean
  onAdd: () => void
  onChange: (highlightIndex: number, value: string) => void
  onRemove: (highlightIndex: number) => void
}

function EducationHighlightsSection({
  index,
  prefix,
  entryLabel,
  highlights,
  errors,
  disabled,
  onAdd,
  onChange,
  onRemove,
}: Readonly<EducationHighlightsSectionProps>) {
  const { t } = useTranslation('applicantProfile')
  const arrayError = errors[`${prefix}.highlights`]?.[0]
  const atLimit = highlights.length >= EDUCATION_LIMITS.maxHighlights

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
            {t('educations.highlights.heading')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('educations.highlights.count', {
              count: highlights.length,
              max: EDUCATION_LIMITS.maxHighlights,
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
          {t('educations.highlights.add')}
        </Button>
      </Box>

      {arrayError ? (
        <Typography variant="body2" color="error" role="alert" sx={{ mb: 1 }}>
          {arrayError}
        </Typography>
      ) : null}

      {highlights.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('educations.highlights.empty')}
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {highlights.map((highlight, hIndex) => {
            const highlightError =
              errors[`${prefix}.highlights.${hIndex}.value`]?.[0]
            return (
              <Box
                key={highlight._key}
                sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}
              >
                <TextField
                  id={`education-${index}-highlight-${hIndex}`}
                  label={t('educations.highlights.label', {
                    index: hIndex + 1,
                  })}
                  placeholder={t('educations.highlights.placeholder')}
                  value={highlight.value}
                  onChange={(e) => onChange(hIndex, e.target.value)}
                  error={Boolean(highlightError)}
                  helperText={highlightError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: { maxLength: EDUCATION_LIMITS.highlightMax },
                  }}
                />

                <IconButton
                  type="button"
                  size="small"
                  color="error"
                  onClick={() => onRemove(hIndex)}
                  disabled={disabled}
                  aria-label={t('educations.highlights.removeAria', {
                    index: hIndex + 1,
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
          {t('educations.highlights.limitReached', {
            max: EDUCATION_LIMITS.maxHighlights,
          })}
        </Typography>
      ) : null}
    </Box>
  )
}

interface EducationMetadataSectionProps {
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

function EducationMetadataSection({
  index,
  prefix,
  entryLabel,
  metadata,
  errors,
  disabled,
  onAdd,
  onChange,
  onRemove,
}: Readonly<EducationMetadataSectionProps>) {
  const { t } = useTranslation('applicantProfile')
  const arrayError = errors[`${prefix}.metadata`]?.[0]
  const atLimit = metadata.length >= EDUCATION_LIMITS.maxMetadataEntries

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
            {t('educations.metadata.heading')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('educations.metadata.count', {
              count: metadata.length,
              max: EDUCATION_LIMITS.maxMetadataEntries,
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
          {t('educations.metadata.add')}
        </Button>
      </Box>

      {arrayError ? (
        <Typography variant="body2" color="error" role="alert" sx={{ mb: 1 }}>
          {arrayError}
        </Typography>
      ) : null}

      {metadata.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('educations.metadata.empty')}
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
                  id={`education-${index}-meta-key-${mIndex}`}
                  label={t('educations.metadata.key')}
                  placeholder={t('educations.metadata.keyPlaceholder')}
                  value={entry.key}
                  onChange={(e) => onChange(mIndex, 'key', e.target.value)}
                  error={Boolean(keyError)}
                  helperText={keyError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: { maxLength: EDUCATION_LIMITS.metadataKeyMax },
                  }}
                />

                <TextField
                  id={`education-${index}-meta-value-${mIndex}`}
                  label={t('educations.metadata.value')}
                  placeholder={t('educations.metadata.valuePlaceholder')}
                  value={entry.value}
                  onChange={(e) => onChange(mIndex, 'value', e.target.value)}
                  error={Boolean(valueError)}
                  helperText={valueError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: { maxLength: EDUCATION_LIMITS.metadataValueMax },
                  }}
                />

                <IconButton
                  type="button"
                  size="small"
                  color="error"
                  onClick={() => onRemove(mIndex)}
                  disabled={disabled}
                  aria-label={t('educations.metadata.removeAria', {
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
          {t('educations.metadata.limitReached', {
            max: EDUCATION_LIMITS.maxMetadataEntries,
          })}
        </Typography>
      ) : null}
    </Box>
  )
}

/**
 * Collapsible card representing a single education entry.
 *
 * Displays a scannable summary header (program, institution, date range,
 * location, keyboard-accessible reorder/expand/remove buttons) and expands
 * to reveal full editing controls for core fields, highlights, and metadata.
 */
export function EducationCard({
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
  onIsCurrentChange,
  onAddHighlight,
  onHighlightChange,
  onRemoveHighlight,
  onAddMetadata,
  onMetadataChange,
  onRemoveMetadata,
}: Readonly<EducationCardProps>) {
  const { t, i18n } = useTranslation('applicantProfile')

  const prefix = `items.${index}`
  const hasCardError = Object.keys(errors).some(
    (key) => key === prefix || key.startsWith(`${prefix}.`),
  )
  const entryLabel = buildEntryLabel(item, index, t('educations.untitledEntry'))
  const dateRangeLabel = buildDateRangeLabel(
    item,
    i18n.language,
    t('educations.present'),
  )
  const bodyId = `education-panel-${item._key}`

  const institutionError = errors[`${prefix}.institution`]?.[0]
  const programError = errors[`${prefix}.program`]?.[0]
  const locationError = errors[`${prefix}.location`]?.[0]
  const startDateError = errors[`${prefix}.startDate`]?.[0]
  const endDateError = errors[`${prefix}.endDate`]?.[0]
  const achievementsError = errors[`${prefix}.achievements`]?.[0]

  return (
    <Paper
      component="article"
      aria-labelledby={`education-heading-${item._key}`}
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
            id={`education-heading-${item._key}`}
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
            {dateRangeLabel ? (
              <Typography variant="caption" color="text.secondary">
                {dateRangeLabel}
              </Typography>
            ) : null}
            {item.location.trim() ? (
              <Typography variant="caption" color="text.secondary">
                • {item.location.trim()}
              </Typography>
            ) : null}
            {item.achievements.trim() ? (
              <Typography variant="caption" color="text.secondary">
                • {item.achievements.trim()}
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
          <IconButton
            type="button"
            size="small"
            onClick={onMoveUp}
            disabled={disabled || index === 0}
            aria-label={t('educations.actions.moveUpAria', {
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
            aria-label={t('educations.actions.moveDownAria', {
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
                ? t('educations.actions.collapseAria', { entry: entryLabel })
                : t('educations.actions.expandAria', { entry: entryLabel })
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
            aria-label={t('educations.actions.removeAria', {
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
                id={`education-institution-${index}`}
                label={t('educations.fields.institution')}
                placeholder={t('educations.fields.institutionPlaceholder')}
                value={item.institution}
                onChange={(e) => onFieldChange('institution', e.target.value)}
                error={Boolean(institutionError)}
                helperText={institutionError}
                disabled={disabled}
                required
                size="small"
                fullWidth
                slotProps={{
                  htmlInput: { maxLength: EDUCATION_LIMITS.institutionMax },
                }}
              />

              <TextField
                id={`education-program-${index}`}
                label={t('educations.fields.program')}
                placeholder={t('educations.fields.programPlaceholder')}
                value={item.program}
                onChange={(e) => onFieldChange('program', e.target.value)}
                error={Boolean(programError)}
                helperText={programError}
                disabled={disabled}
                size="small"
                fullWidth
                slotProps={{
                  htmlInput: { maxLength: EDUCATION_LIMITS.programMax },
                }}
              />

              <TextField
                id={`education-location-${index}`}
                label={t('educations.fields.location')}
                placeholder={t('educations.fields.locationPlaceholder')}
                value={item.location}
                onChange={(e) => onFieldChange('location', e.target.value)}
                error={Boolean(locationError)}
                helperText={locationError}
                disabled={disabled}
                size="small"
                fullWidth
                sx={{ gridColumn: { sm: '1 / -1' } }}
                slotProps={{
                  htmlInput: { maxLength: EDUCATION_LIMITS.locationMax },
                }}
              />

              <TextField
                id={`education-start-date-${index}`}
                type="date"
                label={t('educations.fields.startDate')}
                value={item.startDate}
                onChange={(e) => onFieldChange('startDate', e.target.value)}
                error={Boolean(startDateError)}
                helperText={startDateError}
                disabled={disabled}
                size="small"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />

              <TextField
                id={`education-end-date-${index}`}
                type="date"
                label={t('educations.fields.endDate')}
                value={item.isCurrent ? '' : item.endDate}
                onChange={(e) => onFieldChange('endDate', e.target.value)}
                error={Boolean(endDateError)}
                helperText={endDateError}
                disabled={disabled || item.isCurrent}
                size="small"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Box>

            <FormControlLabel
              control={
                <Checkbox
                  id={`education-is-current-${index}`}
                  checked={item.isCurrent}
                  onChange={(e) => onIsCurrentChange(e.target.checked)}
                  disabled={disabled}
                  size="small"
                />
              }
              label={t('educations.fields.isCurrent')}
            />

            <TextField
              id={`education-achievements-${index}`}
              label={t('educations.fields.achievements')}
              placeholder={t('educations.fields.achievementsPlaceholder')}
              value={item.achievements}
              onChange={(e) => onFieldChange('achievements', e.target.value)}
              error={Boolean(achievementsError)}
              helperText={
                achievementsError ??
                t('educations.fields.achievementsCounter', {
                  count: item.achievements.trim().length,
                  max: EDUCATION_LIMITS.achievementsMax,
                })
              }
              disabled={disabled}
              size="small"
              fullWidth
              slotProps={{
                htmlInput: { maxLength: EDUCATION_LIMITS.achievementsMax },
              }}
            />

            <Divider />

            <EducationHighlightsSection
              index={index}
              prefix={prefix}
              entryLabel={entryLabel}
              highlights={item.highlights}
              errors={errors}
              disabled={disabled}
              onAdd={onAddHighlight}
              onChange={onHighlightChange}
              onRemove={onRemoveHighlight}
            />

            <Divider />

            <EducationMetadataSection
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

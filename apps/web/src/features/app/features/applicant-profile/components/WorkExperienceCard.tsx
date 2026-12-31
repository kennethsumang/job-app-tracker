import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined'
import ArrowUpwardOutlinedIcon from '@mui/icons-material/ArrowUpwardOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ExpandLessOutlinedIcon from '@mui/icons-material/ExpandLessOutlined'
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
  FormHighlightRow,
  FormMetadataRow,
  FormWorkExperienceRow,
} from '@/features/app/features/applicant-profile/types'
import {
  isValidIsoDateOnly,
  WORK_EXPERIENCE_LIMITS,
} from '@/features/app/features/applicant-profile/validators/work-experiences-form.validator'
import {
  EMPLOYMENT_TYPES,
  WORKPLACE_TYPES,
} from '@/features/app/features/applications/constants'
import type { ValidationErrors } from '@/features/core/base.validator'

export type WorkExperienceScalarField =
  | 'jobTitle'
  | 'companyName'
  | 'employmentType'
  | 'workplaceType'
  | 'location'
  | 'startDate'
  | 'endDate'
  | 'summary'

interface WorkExperienceCardProps {
  item: FormWorkExperienceRow
  index: number
  totalCount: number
  expanded: boolean
  errors: ValidationErrors
  disabled: boolean
  onToggleExpand: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
  onFieldChange: (field: WorkExperienceScalarField, value: string) => void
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

function buildRoleLabel(
  item: FormWorkExperienceRow,
  index: number,
  untitledFallback: string,
): string {
  const title = item.jobTitle.trim()
  const company = item.companyName.trim()
  if (title && company) return `${title} · ${company}`
  return title || company || `${untitledFallback} ${index + 1}`
}

function buildDateRangeLabel(
  item: FormWorkExperienceRow,
  locale: string,
  presentLabel: string,
): string | null {
  const startFormatted = formatIsoMonthYear(item.startDate, locale)
  if (!startFormatted) return null
  const endFormatted = item.isCurrent
    ? presentLabel
    : formatIsoMonthYear(item.endDate, locale)
  return endFormatted ? `${startFormatted} – ${endFormatted}` : startFormatted
}

interface HighlightsSubSectionProps {
  index: number
  prefix: string
  roleLabel: string
  highlights: FormHighlightRow[]
  errors: ValidationErrors
  disabled: boolean
  onAdd: () => void
  onChange: (highlightIndex: number, value: string) => void
  onRemove: (highlightIndex: number) => void
}

function WorkExperienceHighlightsSection({
  index,
  prefix,
  roleLabel,
  highlights,
  errors,
  disabled,
  onAdd,
  onChange,
  onRemove,
}: Readonly<HighlightsSubSectionProps>) {
  const { t } = useTranslation('applicantProfile')
  const arrayError = errors[`${prefix}.highlights`]?.[0]
  const atLimit = highlights.length >= WORK_EXPERIENCE_LIMITS.maxHighlights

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
            {t('workExperiences.highlights.heading')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('workExperiences.highlights.count', {
              count: highlights.length,
              max: WORK_EXPERIENCE_LIMITS.maxHighlights,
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
          {t('workExperiences.highlights.add')}
        </Button>
      </Box>

      {arrayError ? (
        <Typography variant="body2" color="error" role="alert" sx={{ mb: 1 }}>
          {arrayError}
        </Typography>
      ) : null}

      {highlights.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('workExperiences.highlights.empty')}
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
                  id={`work-exp-${index}-highlight-${hIndex}`}
                  label={t('workExperiences.highlights.label', {
                    index: hIndex + 1,
                  })}
                  placeholder={t('workExperiences.highlights.placeholder')}
                  value={highlight.value}
                  onChange={(e) => onChange(hIndex, e.target.value)}
                  error={Boolean(highlightError)}
                  helperText={highlightError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      maxLength: WORK_EXPERIENCE_LIMITS.highlightMax,
                    },
                  }}
                />

                <IconButton
                  type="button"
                  size="small"
                  color="error"
                  onClick={() => onRemove(hIndex)}
                  disabled={disabled}
                  aria-label={t('workExperiences.highlights.removeAria', {
                    index: hIndex + 1,
                    role: roleLabel,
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
          {t('workExperiences.highlights.limitReached', {
            max: WORK_EXPERIENCE_LIMITS.maxHighlights,
          })}
        </Typography>
      ) : null}
    </Box>
  )
}

interface MetadataSubSectionProps {
  index: number
  prefix: string
  roleLabel: string
  metadata: FormMetadataRow[]
  errors: ValidationErrors
  disabled: boolean
  onAdd: () => void
  onChange: (metaIndex: number, field: 'key' | 'value', value: string) => void
  onRemove: (metaIndex: number) => void
}

function WorkExperienceMetadataSection({
  index,
  prefix,
  roleLabel,
  metadata,
  errors,
  disabled,
  onAdd,
  onChange,
  onRemove,
}: Readonly<MetadataSubSectionProps>) {
  const { t } = useTranslation('applicantProfile')
  const arrayError = errors[`${prefix}.metadata`]?.[0]
  const atLimit = metadata.length >= WORK_EXPERIENCE_LIMITS.maxMetadataEntries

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
            {t('workExperiences.metadata.heading')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('workExperiences.metadata.count', {
              count: metadata.length,
              max: WORK_EXPERIENCE_LIMITS.maxMetadataEntries,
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
          {t('workExperiences.metadata.add')}
        </Button>
      </Box>

      {arrayError ? (
        <Typography variant="body2" color="error" role="alert" sx={{ mb: 1 }}>
          {arrayError}
        </Typography>
      ) : null}

      {metadata.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('workExperiences.metadata.empty')}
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
                  id={`work-exp-${index}-meta-key-${mIndex}`}
                  label={t('workExperiences.metadata.key')}
                  placeholder={t('workExperiences.metadata.keyPlaceholder')}
                  value={entry.key}
                  onChange={(e) => onChange(mIndex, 'key', e.target.value)}
                  error={Boolean(keyError)}
                  helperText={keyError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      maxLength: WORK_EXPERIENCE_LIMITS.metadataKeyMax,
                    },
                  }}
                />

                <TextField
                  id={`work-exp-${index}-meta-value-${mIndex}`}
                  label={t('workExperiences.metadata.value')}
                  placeholder={t('workExperiences.metadata.valuePlaceholder')}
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
                      maxLength: WORK_EXPERIENCE_LIMITS.metadataValueMax,
                    },
                  }}
                />

                <IconButton
                  type="button"
                  size="small"
                  color="error"
                  onClick={() => onRemove(mIndex)}
                  disabled={disabled}
                  aria-label={t('workExperiences.metadata.removeAria', {
                    index: mIndex + 1,
                    role: roleLabel,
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
          {t('workExperiences.metadata.limitReached', {
            max: WORK_EXPERIENCE_LIMITS.maxMetadataEntries,
          })}
        </Typography>
      ) : null}
    </Box>
  )
}

/**
 * Collapsible card representing a single work experience entry.
 *
 * Displays a scannable summary header (role, company, date range, chips,
 * keyboard-accessible reorder/expand/remove buttons) and expands to reveal
 * full editing controls for core fields, highlights, and metadata.
 */
export function WorkExperienceCard({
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
}: Readonly<WorkExperienceCardProps>) {
  const { t, i18n } = useTranslation('applicantProfile')

  const prefix = `items.${index}`
  const hasCardError = Object.keys(errors).some(
    (key) => key === prefix || key.startsWith(`${prefix}.`),
  )
  const roleLabel = buildRoleLabel(
    item,
    index,
    t('workExperiences.untitledRole'),
  )
  const dateRangeLabel = buildDateRangeLabel(
    item,
    i18n.language,
    t('workExperiences.present'),
  )
  const bodyId = `work-experience-panel-${item._key}`

  const jobTitleError = errors[`${prefix}.jobTitle`]?.[0]
  const companyNameError = errors[`${prefix}.companyName`]?.[0]
  const employmentTypeError = errors[`${prefix}.employmentType`]?.[0]
  const workplaceTypeError = errors[`${prefix}.workplaceType`]?.[0]
  const locationError = errors[`${prefix}.location`]?.[0]
  const startDateError = errors[`${prefix}.startDate`]?.[0]
  const endDateError = errors[`${prefix}.endDate`]?.[0]
  const summaryError = errors[`${prefix}.summary`]?.[0]

  return (
    <Paper
      component="article"
      aria-labelledby={`work-experience-heading-${item._key}`}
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
            id={`work-experience-heading-${item._key}`}
            variant="subtitle1"
            component="h3"
            sx={{ fontWeight: 600, wordBreak: 'break-word' }}
          >
            {roleLabel}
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
            {item.employmentType ? (
              <Chip
                size="small"
                variant="outlined"
                label={t(
                  `workExperiences.employmentTypes.${item.employmentType}`,
                )}
              />
            ) : null}
            {item.workplaceType ? (
              <Chip
                size="small"
                variant="outlined"
                label={t(
                  `workExperiences.workplaceTypes.${item.workplaceType}`,
                )}
              />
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
            aria-label={t('workExperiences.actions.moveUpAria', {
              role: roleLabel,
            })}
          >
            <ArrowUpwardOutlinedIcon fontSize="small" />
          </IconButton>

          <IconButton
            type="button"
            size="small"
            onClick={onMoveDown}
            disabled={disabled || index === totalCount - 1}
            aria-label={t('workExperiences.actions.moveDownAria', {
              role: roleLabel,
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
                ? t('workExperiences.actions.collapseAria', { role: roleLabel })
                : t('workExperiences.actions.expandAria', { role: roleLabel })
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
            aria-label={t('workExperiences.actions.removeAria', {
              role: roleLabel,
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
                id={`work-exp-job-title-${index}`}
                label={t('workExperiences.fields.jobTitle')}
                placeholder={t('workExperiences.fields.jobTitlePlaceholder')}
                value={item.jobTitle}
                onChange={(e) => onFieldChange('jobTitle', e.target.value)}
                error={Boolean(jobTitleError)}
                helperText={jobTitleError}
                disabled={disabled}
                required
                size="small"
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: WORK_EXPERIENCE_LIMITS.jobTitleMax,
                  },
                }}
              />

              <TextField
                id={`work-exp-company-${index}`}
                label={t('workExperiences.fields.companyName')}
                placeholder={t('workExperiences.fields.companyNamePlaceholder')}
                value={item.companyName}
                onChange={(e) => onFieldChange('companyName', e.target.value)}
                error={Boolean(companyNameError)}
                helperText={companyNameError}
                disabled={disabled}
                required
                size="small"
                fullWidth
                slotProps={{
                  htmlInput: {
                    maxLength: WORK_EXPERIENCE_LIMITS.companyNameMax,
                  },
                }}
              />

              <TextField
                id={`work-exp-employment-type-${index}`}
                select
                label={t('workExperiences.fields.employmentType')}
                value={item.employmentType}
                onChange={(e) =>
                  onFieldChange('employmentType', e.target.value)
                }
                error={Boolean(employmentTypeError)}
                helperText={employmentTypeError}
                disabled={disabled}
                size="small"
                fullWidth
              >
                <MenuItem value="">
                  {t('workExperiences.fields.noneOption')}
                </MenuItem>
                {EMPLOYMENT_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>
                    {t(`workExperiences.employmentTypes.${type}`)}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id={`work-exp-workplace-type-${index}`}
                select
                label={t('workExperiences.fields.workplaceType')}
                value={item.workplaceType}
                onChange={(e) => onFieldChange('workplaceType', e.target.value)}
                error={Boolean(workplaceTypeError)}
                helperText={workplaceTypeError}
                disabled={disabled}
                size="small"
                fullWidth
              >
                <MenuItem value="">
                  {t('workExperiences.fields.noneOption')}
                </MenuItem>
                {WORKPLACE_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>
                    {t(`workExperiences.workplaceTypes.${type}`)}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                id={`work-exp-location-${index}`}
                label={t('workExperiences.fields.location')}
                placeholder={t('workExperiences.fields.locationPlaceholder')}
                value={item.location}
                onChange={(e) => onFieldChange('location', e.target.value)}
                error={Boolean(locationError)}
                helperText={locationError}
                disabled={disabled}
                size="small"
                fullWidth
                sx={{ gridColumn: { sm: '1 / -1' } }}
                slotProps={{
                  htmlInput: {
                    maxLength: WORK_EXPERIENCE_LIMITS.locationMax,
                  },
                }}
              />

              <TextField
                id={`work-exp-start-date-${index}`}
                type="date"
                label={t('workExperiences.fields.startDate')}
                value={item.startDate}
                onChange={(e) => onFieldChange('startDate', e.target.value)}
                error={Boolean(startDateError)}
                helperText={startDateError}
                disabled={disabled}
                required
                size="small"
                fullWidth
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />

              <TextField
                id={`work-exp-end-date-${index}`}
                type="date"
                label={t('workExperiences.fields.endDate')}
                value={item.isCurrent ? '' : item.endDate}
                onChange={(e) => onFieldChange('endDate', e.target.value)}
                error={Boolean(endDateError)}
                helperText={endDateError}
                disabled={disabled || item.isCurrent}
                size="small"
                fullWidth
                slotProps={{
                  inputLabel: { shrink: true },
                }}
              />
            </Box>

            <FormControlLabel
              control={
                <Checkbox
                  id={`work-exp-is-current-${index}`}
                  checked={item.isCurrent}
                  onChange={(e) => onIsCurrentChange(e.target.checked)}
                  disabled={disabled}
                  size="small"
                />
              }
              label={t('workExperiences.fields.isCurrent')}
            />

            <TextField
              id={`work-exp-summary-${index}`}
              label={t('workExperiences.fields.summary')}
              placeholder={t('workExperiences.fields.summaryPlaceholder')}
              value={item.summary}
              onChange={(e) => onFieldChange('summary', e.target.value)}
              error={Boolean(summaryError)}
              helperText={
                summaryError ??
                t('workExperiences.fields.summaryCounter', {
                  count: item.summary.trim().length,
                  max: WORK_EXPERIENCE_LIMITS.summaryMax,
                })
              }
              disabled={disabled}
              multiline
              minRows={3}
              maxRows={8}
              size="small"
              fullWidth
              slotProps={{
                htmlInput: {
                  maxLength: WORK_EXPERIENCE_LIMITS.summaryMax,
                },
              }}
            />

            <Divider />

            <WorkExperienceHighlightsSection
              index={index}
              prefix={prefix}
              roleLabel={roleLabel}
              highlights={item.highlights}
              errors={errors}
              disabled={disabled}
              onAdd={onAddHighlight}
              onChange={onHighlightChange}
              onRemove={onRemoveHighlight}
            />

            <Divider />

            <WorkExperienceMetadataSection
              index={index}
              prefix={prefix}
              roleLabel={roleLabel}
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

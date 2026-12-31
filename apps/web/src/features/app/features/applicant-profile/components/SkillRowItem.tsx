import ArrowDownwardOutlinedIcon from '@mui/icons-material/ArrowDownwardOutlined'
import ArrowUpwardOutlinedIcon from '@mui/icons-material/ArrowUpwardOutlined'
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import FormControl from '@mui/material/FormControl'
import IconButton from '@mui/material/IconButton'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { FormSkillRow } from '@/features/app/features/applicant-profile/types'
import {
  SKILL_LIMITS,
  SKILL_PROFICIENCIES,
} from '@/features/app/features/applicant-profile/validators/skills-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'

export interface SkillRowItemProps {
  row: FormSkillRow
  index: number
  totalCount: number
  isEditing: boolean
  disabled: boolean
  categoryOptions: string[]
  errors: ValidationErrors
  onMoveUp: () => void
  onMoveDown: () => void
  onStartEdit: () => void
  onDoneEdit: () => void
  onRemove: () => void
  onFieldChange: (
    field: 'name' | 'category' | 'proficiency',
    value: string,
  ) => void
}

/**
 * Single skill row inside `SkillsTabPanel`, supporting both compact display
 * mode (with reorder, edit, and remove controls) and inline edit mode.
 */
export function SkillRowItem({
  row,
  index,
  totalCount,
  isEditing,
  disabled,
  categoryOptions,
  errors,
  onMoveUp,
  onMoveDown,
  onStartEdit,
  onDoneEdit,
  onRemove,
  onFieldChange,
}: Readonly<SkillRowItemProps>) {
  const { t } = useTranslation('applicantProfile')

  const nameError = errors[`items.${index}.name`]?.[0]
  const categoryError = errors[`items.${index}.category`]?.[0]
  const proficiencyError = errors[`items.${index}.proficiency`]?.[0]
  const hasError = Boolean(nameError || categoryError || proficiencyError)
  const displayName = row.name.trim() || t('skills.untitledEntry')

  return (
    <Paper
      variant="outlined"
      sx={{
        px: 1.5,
        py: 1,
        borderRadius: 1.5,
        borderColor: hasError ? 'error.main' : 'divider',
      }}
    >
      {isEditing ? (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          sx={{
            alignItems: { xs: 'stretch', sm: 'flex-start' },
            py: 0.5,
          }}
        >
          <TextField
            size="small"
            required
            label={t('skills.fields.name')}
            value={row.name}
            disabled={disabled}
            error={Boolean(nameError)}
            helperText={nameError}
            onChange={(event) => onFieldChange('name', event.target.value)}
            slotProps={{
              htmlInput: { maxLength: SKILL_LIMITS.nameMax },
            }}
            sx={{ flex: 1.5 }}
          />

          <Autocomplete<string, false, false, true>
            freeSolo
            disabled={disabled}
            options={categoryOptions}
            inputValue={row.category}
            onInputChange={(_event, newInputValue) => {
              onFieldChange('category', newInputValue)
            }}
            onChange={(_event, newValue) => {
              onFieldChange(
                'category',
                typeof newValue === 'string' ? newValue : '',
              )
            }}
            sx={{ flex: 1.3 }}
            renderInput={(params) => (
              <TextField
                {...params}
                size="small"
                label={t('skills.fields.category')}
                placeholder={t('skills.fields.categoryPlaceholder')}
                error={Boolean(categoryError)}
                helperText={categoryError}
                slotProps={{
                  ...params.slotProps,
                  htmlInput: {
                    ...params.slotProps.htmlInput,
                    maxLength: SKILL_LIMITS.categoryMax,
                  },
                }}
              />
            )}
          />

          <FormControl
            size="small"
            error={Boolean(proficiencyError)}
            sx={{ minWidth: { sm: 148 } }}
          >
            <InputLabel id={`skill-proficiency-label-${row._key}`}>
              {t('skills.fields.proficiency')}
            </InputLabel>
            <Select
              labelId={`skill-proficiency-label-${row._key}`}
              label={t('skills.fields.proficiency')}
              value={row.proficiency}
              disabled={disabled}
              onChange={(event) =>
                onFieldChange('proficiency', event.target.value)
              }
            >
              <MenuItem value="">
                <em>{t('skills.proficiencies.NONE')}</em>
              </MenuItem>
              {SKILL_PROFICIENCIES.map((level) => (
                <MenuItem key={level} value={level}>
                  {t(`skills.proficiencies.${level}`)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Tooltip title={t('skills.actions.doneEditing')}>
            <IconButton
              type="button"
              color="primary"
              size="small"
              aria-label={t('skills.actions.doneEditingAria', {
                entry: displayName,
              })}
              onClick={onDoneEdit}
              disabled={disabled}
              sx={{ alignSelf: { sm: 'center' } }}
            >
              <CheckOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      ) : (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
              minWidth: 0,
            }}
          >
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, wordBreak: 'break-word' }}
            >
              {displayName}
            </Typography>
            {row.proficiency ? (
              <Chip
                size="small"
                variant="outlined"
                label={t(`skills.proficiencies.${row.proficiency}`)}
              />
            ) : null}
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <IconButton
              type="button"
              size="small"
              aria-label={t('skills.actions.moveUpAria', {
                entry: displayName,
              })}
              disabled={disabled || index === 0}
              onClick={onMoveUp}
            >
              <ArrowUpwardOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton
              type="button"
              size="small"
              aria-label={t('skills.actions.moveDownAria', {
                entry: displayName,
              })}
              disabled={disabled || index === totalCount - 1}
              onClick={onMoveDown}
            >
              <ArrowDownwardOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton
              type="button"
              size="small"
              aria-label={t('skills.actions.editAria', {
                entry: displayName,
              })}
              disabled={disabled}
              onClick={onStartEdit}
            >
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
            <IconButton
              type="button"
              size="small"
              color="error"
              aria-label={t('skills.actions.removeAria', {
                entry: displayName,
              })}
              disabled={disabled}
              onClick={onRemove}
            >
              <DeleteOutlineOutlinedIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      )}
    </Paper>
  )
}

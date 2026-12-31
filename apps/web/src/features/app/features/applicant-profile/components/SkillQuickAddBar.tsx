import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import type { KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { SkillProficiency } from '@/features/app/features/applicant-profile/types'
import {
  SKILL_LIMITS,
  SKILL_PROFICIENCIES,
} from '@/features/app/features/applicant-profile/validators/skills-form.validator'

export interface SkillOption {
  label: string
  value: string
  category?: string
  isCustom?: boolean
}

export interface SkillQuickAddBarProps {
  draftName: string
  draftCategory: string
  draftProficiency: SkillProficiency | ''
  draftNote: string | null
  disabled: boolean
  availableSkillOptions: SkillOption[]
  existingLowerNames: Set<string>
  categoryOptions: string[]
  onDraftNameChange: (value: string) => void
  onDraftCategoryChange: (value: string) => void
  onDraftProficiencyChange: (value: SkillProficiency | '') => void
  onAddSkills: (rawInput: string, explicitCategory?: string) => void
}

const filterSkillOptions = createFilterOptions<SkillOption>({
  stringify: (option) => option.value,
})

function filterSkillOptionsWithCustom(
  options: SkillOption[],
  inputValue: string,
  existingLowerNames: Set<string>,
  formatCustomLabel: (name: string) => string,
  params: Parameters<typeof filterSkillOptions>[1],
): SkillOption[] {
  const filtered = filterSkillOptions(options, params)
  const trimmed = inputValue.trim()
  if (trimmed.length === 0 || trimmed.includes(',')) return filtered

  const lower = trimmed.toLowerCase()
  const alreadyInOptions = filtered.some(
    (opt) => opt.value.toLowerCase() === lower,
  )
  if (!alreadyInOptions && !existingLowerNames.has(lower)) {
    filtered.push({
      label: formatCustomLabel(trimmed),
      value: trimmed,
      isCustom: true,
    })
  }
  return filtered
}

/**
 * Quick-add input bar for adding curated suggestions, custom skills, or
 * comma-separated skill lists with optional category and proficiency.
 */
export function SkillQuickAddBar({
  draftName,
  draftCategory,
  draftProficiency,
  draftNote,
  disabled,
  availableSkillOptions,
  existingLowerNames,
  categoryOptions,
  onDraftNameChange,
  onDraftCategoryChange,
  onDraftProficiencyChange,
  onAddSkills,
}: Readonly<SkillQuickAddBarProps>) {
  const { t } = useTranslation('applicantProfile')

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' && draftName.trim().length > 0) {
      event.preventDefault()
      onAddSkills(draftName)
    }
  }

  return (
    <Box
      sx={{
        p: 2,
        mb: 2.5,
        border: 1,
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'action.hover',
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        sx={{ alignItems: { xs: 'stretch', sm: 'flex-start' } }}
      >
        <Autocomplete<SkillOption, false, false, true>
          freeSolo
          clearOnBlur={false}
          disabled={disabled}
          options={availableSkillOptions}
          inputValue={draftName}
          onInputChange={(_event, newInputValue, reason) => {
            if (reason === 'reset') return
            onDraftNameChange(newInputValue)
          }}
          onChange={(_event, newValue) => {
            if (!newValue) return
            if (typeof newValue === 'string') {
              onAddSkills(newValue)
              return
            }
            onAddSkills(newValue.value, newValue.category)
          }}
          filterOptions={(options, params) =>
            filterSkillOptionsWithCustom(
              options,
              params.inputValue,
              existingLowerNames,
              (name) => t('skills.addCustomOption', { name }),
              params,
            )
          }
          getOptionLabel={(option) =>
            typeof option === 'string' ? option : option.label
          }
          isOptionEqualToValue={(option, value) => {
            const target = typeof value === 'string' ? value : value.value
            return option.value.toLowerCase() === target.toLowerCase()
          }}
          renderOption={(props, option) => {
            const { key, ...rest } = props
            return (
              <Box
                component="li"
                key={key}
                {...rest}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  width: '100%',
                }}
              >
                <Typography variant="body2">{option.label}</Typography>
                {option.category ? (
                  <Typography variant="caption" color="text.secondary">
                    {option.category}
                  </Typography>
                ) : null}
              </Box>
            )
          }}
          sx={{ flex: 2, minWidth: 0 }}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              label={t('skills.fields.name')}
              placeholder={t('skills.fields.namePlaceholder')}
              onKeyDown={handleKeyDown}
              slotProps={{
                ...params.slotProps,
                htmlInput: {
                  ...params.slotProps.htmlInput,
                  maxLength: SKILL_LIMITS.nameMax * 5,
                },
              }}
            />
          )}
        />

        <Autocomplete<string, false, false, true>
          freeSolo
          disabled={disabled}
          options={categoryOptions}
          inputValue={draftCategory}
          onInputChange={(_event, newInputValue) => {
            onDraftCategoryChange(newInputValue)
          }}
          onChange={(_event, newValue) => {
            onDraftCategoryChange(typeof newValue === 'string' ? newValue : '')
          }}
          sx={{ flex: 1.3, minWidth: 0 }}
          renderInput={(params) => (
            <TextField
              {...params}
              size="small"
              label={t('skills.fields.category')}
              placeholder={t('skills.fields.categoryPlaceholder')}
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

        <FormControl size="small" sx={{ minWidth: { sm: 148 } }}>
          <InputLabel id="skill-draft-proficiency-label">
            {t('skills.fields.proficiency')}
          </InputLabel>
          <Select
            labelId="skill-draft-proficiency-label"
            label={t('skills.fields.proficiency')}
            value={draftProficiency}
            disabled={disabled}
            onChange={(event) =>
              onDraftProficiencyChange(
                event.target.value as SkillProficiency | '',
              )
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

        <Button
          type="button"
          variant="contained"
          size="medium"
          startIcon={<AddOutlinedIcon />}
          disabled={disabled || draftName.trim().length === 0}
          onClick={() => onAddSkills(draftName)}
          sx={{ flexShrink: 0, minHeight: 40 }}
        >
          {t('skills.add')}
        </Button>
      </Stack>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', mt: 1 }}
      >
        {t('skills.quickAddHint')}
      </Typography>

      {draftNote ? (
        <Typography
          variant="caption"
          color="warning.main"
          role="status"
          sx={{ display: 'block', mt: 0.5 }}
        >
          {draftNote}
        </Typography>
      ) : null}
    </Box>
  )
}

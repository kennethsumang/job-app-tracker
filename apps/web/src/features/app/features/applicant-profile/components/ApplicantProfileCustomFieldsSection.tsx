import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { FormCustomFieldRow } from '@/features/app/features/applicant-profile/types'
import { APPLICANT_PROFILE_LIMITS } from '@/features/app/features/applicant-profile/validators/applicant-profile-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'

type CustomFieldKey = 'label' | 'value'

interface ApplicantProfileCustomFieldsSectionProps {
  customFields: FormCustomFieldRow[]
  errors: ValidationErrors
  disabled: boolean
  onAdd: () => void
  onChange: (index: number, field: CustomFieldKey, value: string) => void
  onRemove: (index: number) => void
}

/** Repeatable custom label/value fields section. */
export function ApplicantProfileCustomFieldsSection({
  customFields,
  errors,
  disabled,
  onAdd,
  onChange,
  onRemove,
}: Readonly<ApplicantProfileCustomFieldsSectionProps>) {
  const { t } = useTranslation('applicantProfile')
  const atLimit =
    customFields.length >= APPLICANT_PROFILE_LIMITS.maxCustomFields
  const arrayError = errors.customFields?.[0]

  return (
    <Box
      component="section"
      aria-labelledby="applicant-profile-custom-fields-heading"
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          mb: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography
            id="applicant-profile-custom-fields-heading"
            variant="subtitle1"
            component="h2"
            sx={{ fontWeight: 600 }}
          >
            {t('customFields.heading')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('customFields.count', {
              count: customFields.length,
              max: APPLICANT_PROFILE_LIMITS.maxCustomFields,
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
          {t('customFields.add')}
        </Button>
      </Box>

      {arrayError ? (
        <Typography variant="body2" color="error" role="alert" sx={{ mb: 1.5 }}>
          {arrayError}
        </Typography>
      ) : null}

      {customFields.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('customFields.empty')}
        </Typography>
      ) : (
        <Stack spacing={2}>
          {customFields.map((field, index) => {
            const labelError = errors[`customFields.${index}.label`]?.[0]
            const valueError = errors[`customFields.${index}.value`]?.[0]

            return (
              <Box
                key={field._key}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1.6fr auto' },
                  gap: 1.5,
                  alignItems: 'start',
                }}
              >
                <TextField
                  id={`applicant-profile-custom-label-${index}`}
                  label={t('customFields.label')}
                  placeholder={t('customFields.labelPlaceholder')}
                  value={field.label}
                  onChange={(e) => onChange(index, 'label', e.target.value)}
                  error={Boolean(labelError)}
                  helperText={labelError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      maxLength: APPLICANT_PROFILE_LIMITS.customFieldLabelMax,
                    },
                  }}
                />

                <TextField
                  id={`applicant-profile-custom-value-${index}`}
                  label={t('customFields.value')}
                  placeholder={t('customFields.valuePlaceholder')}
                  value={field.value}
                  onChange={(e) => onChange(index, 'value', e.target.value)}
                  error={Boolean(valueError)}
                  helperText={valueError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      maxLength: APPLICANT_PROFILE_LIMITS.customFieldValueMax,
                    },
                  }}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', pt: 0.25 }}>
                  <IconButton
                    type="button"
                    size="small"
                    color="error"
                    onClick={() => onRemove(index)}
                    disabled={disabled}
                    aria-label={t('customFields.removeAria', {
                      index: index + 1,
                    })}
                  >
                    <DeleteOutlineOutlinedIcon fontSize="small" />
                  </IconButton>
                </Box>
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
          {t('customFields.limitReached', {
            max: APPLICANT_PROFILE_LIMITS.maxCustomFields,
          })}
        </Typography>
      ) : null}
    </Box>
  )
}

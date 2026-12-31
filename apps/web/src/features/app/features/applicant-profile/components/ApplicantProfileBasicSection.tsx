import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { ApplicantProfileFormInput } from '@/features/app/features/applicant-profile/types'
import { APPLICANT_PROFILE_LIMITS } from '@/features/app/features/applicant-profile/validators/applicant-profile-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'

type ScalarFieldKey =
  | 'fullName'
  | 'headline'
  | 'email'
  | 'phone'
  | 'location'
  | 'summary'

interface ApplicantProfileBasicSectionProps {
  form: ApplicantProfileFormInput
  errors: ValidationErrors
  disabled: boolean
  onFieldChange: (field: ScalarFieldKey, value: string) => void
}

/** Personal, contact, and summary fields for the applicant profile. */
export function ApplicantProfileBasicSection({
  form,
  errors,
  disabled,
  onFieldChange,
}: Readonly<ApplicantProfileBasicSectionProps>) {
  const { t } = useTranslation('applicantProfile')

  const getError = (field: ScalarFieldKey): string | undefined =>
    errors[field]?.[0]

  const summaryError = getError('summary')

  return (
    <Box component="section" aria-labelledby="applicant-profile-basic-heading">
      <Typography
        id="applicant-profile-basic-heading"
        variant="subtitle1"
        component="h2"
        sx={{ fontWeight: 600, mb: 2 }}
      >
        {t('basic.heading')}
      </Typography>

      <Stack spacing={2}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: 2,
          }}
        >
          <TextField
            id="applicant-profile-full-name"
            label={t('basic.fullName')}
            placeholder={t('basic.fullNamePlaceholder')}
            value={form.fullName}
            onChange={(e) => onFieldChange('fullName', e.target.value)}
            error={Boolean(getError('fullName'))}
            helperText={getError('fullName')}
            disabled={disabled}
            autoComplete="name"
            fullWidth
            slotProps={{
              htmlInput: { maxLength: APPLICANT_PROFILE_LIMITS.fullNameMax },
            }}
          />

          <TextField
            id="applicant-profile-headline"
            label={t('basic.headline')}
            placeholder={t('basic.headlinePlaceholder')}
            value={form.headline}
            onChange={(e) => onFieldChange('headline', e.target.value)}
            error={Boolean(getError('headline'))}
            helperText={getError('headline')}
            disabled={disabled}
            autoComplete="organization-title"
            fullWidth
            slotProps={{
              htmlInput: { maxLength: APPLICANT_PROFILE_LIMITS.headlineMax },
            }}
          />

          <TextField
            id="applicant-profile-email"
            type="email"
            label={t('basic.email')}
            placeholder={t('basic.emailPlaceholder')}
            value={form.email}
            onChange={(e) => onFieldChange('email', e.target.value)}
            error={Boolean(getError('email'))}
            helperText={getError('email')}
            disabled={disabled}
            autoComplete="email"
            fullWidth
            slotProps={{
              htmlInput: { maxLength: APPLICANT_PROFILE_LIMITS.emailMax },
            }}
          />

          <TextField
            id="applicant-profile-phone"
            type="tel"
            label={t('basic.phone')}
            placeholder={t('basic.phonePlaceholder')}
            value={form.phone}
            onChange={(e) => onFieldChange('phone', e.target.value)}
            error={Boolean(getError('phone'))}
            helperText={getError('phone')}
            disabled={disabled}
            autoComplete="tel"
            fullWidth
            slotProps={{
              htmlInput: { maxLength: APPLICANT_PROFILE_LIMITS.phoneMax },
            }}
          />
        </Box>

        <TextField
          id="applicant-profile-location"
          label={t('basic.location')}
          placeholder={t('basic.locationPlaceholder')}
          value={form.location}
          onChange={(e) => onFieldChange('location', e.target.value)}
          error={Boolean(getError('location'))}
          helperText={getError('location')}
          disabled={disabled}
          autoComplete="address-level2"
          fullWidth
          slotProps={{
            htmlInput: { maxLength: APPLICANT_PROFILE_LIMITS.locationMax },
          }}
        />

        <TextField
          id="applicant-profile-summary"
          label={t('basic.summary')}
          placeholder={t('basic.summaryPlaceholder')}
          value={form.summary}
          onChange={(e) => onFieldChange('summary', e.target.value)}
          error={Boolean(summaryError)}
          helperText={
            summaryError ??
            t('basic.summaryCounter', {
              count: form.summary.length,
              max: APPLICANT_PROFILE_LIMITS.summaryMax,
            })
          }
          disabled={disabled}
          multiline
          minRows={4}
          maxRows={10}
          fullWidth
          slotProps={{
            htmlInput: { maxLength: APPLICANT_PROFILE_LIMITS.summaryMax },
          }}
        />
      </Stack>
    </Box>
  )
}

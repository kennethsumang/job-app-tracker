import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined'
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { FormLinkRow } from '@/features/app/features/applicant-profile/types'
import {
  APPLICANT_PROFILE_LIMITS,
  isSafeHttpUrl,
} from '@/features/app/features/applicant-profile/validators/applicant-profile-form.validator'
import type { ValidationErrors } from '@/features/core/base.validator'

type LinkRowField = 'label' | 'url' | 'type'

interface ApplicantProfileLinksSectionProps {
  links: FormLinkRow[]
  errors: ValidationErrors
  disabled: boolean
  onAdd: () => void
  onChange: (index: number, field: LinkRowField, value: string) => void
  onRemove: (index: number) => void
}

/** Repeatable external links section (LinkedIn, GitHub, portfolio, etc.). */
export function ApplicantProfileLinksSection({
  links,
  errors,
  disabled,
  onAdd,
  onChange,
  onRemove,
}: Readonly<ApplicantProfileLinksSectionProps>) {
  const { t } = useTranslation('applicantProfile')
  const atLimit = links.length >= APPLICANT_PROFILE_LIMITS.maxLinks
  const arrayError = errors.links?.[0]

  return (
    <Box component="section" aria-labelledby="applicant-profile-links-heading">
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
            id="applicant-profile-links-heading"
            variant="subtitle1"
            component="h2"
            sx={{ fontWeight: 600 }}
          >
            {t('links.heading')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('links.count', {
              count: links.length,
              max: APPLICANT_PROFILE_LIMITS.maxLinks,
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
          {t('links.add')}
        </Button>
      </Box>

      {arrayError ? (
        <Typography variant="body2" color="error" role="alert" sx={{ mb: 1.5 }}>
          {arrayError}
        </Typography>
      ) : null}

      {links.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          {t('links.empty')}
        </Typography>
      ) : (
        <Stack spacing={2}>
          {links.map((link, index) => {
            const labelError = errors[`links.${index}.label`]?.[0]
            const urlError = errors[`links.${index}.url`]?.[0]
            const typeError = errors[`links.${index}.type`]?.[0]
            const safeUrl = isSafeHttpUrl(link.url) ? link.url.trim() : null

            return (
              <Box
                key={link._key}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: '1fr 1.6fr 0.8fr auto',
                  },
                  gap: 1.5,
                  alignItems: 'start',
                }}
              >
                <TextField
                  id={`applicant-profile-link-label-${index}`}
                  label={t('links.label')}
                  placeholder={t('links.labelPlaceholder')}
                  value={link.label}
                  onChange={(e) => onChange(index, 'label', e.target.value)}
                  error={Boolean(labelError)}
                  helperText={labelError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      maxLength: APPLICANT_PROFILE_LIMITS.linkLabelMax,
                    },
                  }}
                />

                <TextField
                  id={`applicant-profile-link-url-${index}`}
                  type="url"
                  label={t('links.url')}
                  placeholder={t('links.urlPlaceholder')}
                  value={link.url}
                  onChange={(e) => onChange(index, 'url', e.target.value)}
                  error={Boolean(urlError)}
                  helperText={urlError}
                  disabled={disabled}
                  required
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      maxLength: APPLICANT_PROFILE_LIMITS.linkUrlMax,
                    },
                  }}
                />

                <TextField
                  id={`applicant-profile-link-type-${index}`}
                  label={t('links.type')}
                  placeholder={t('links.typePlaceholder')}
                  value={link.type}
                  onChange={(e) => onChange(index, 'type', e.target.value)}
                  error={Boolean(typeError)}
                  helperText={typeError}
                  disabled={disabled}
                  size="small"
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      maxLength: APPLICANT_PROFILE_LIMITS.linkTypeMax,
                    },
                  }}
                />

                <Box sx={{ display: 'flex', alignItems: 'center', pt: 0.25 }}>
                  {safeUrl ? (
                    <IconButton
                      component="a"
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      size="small"
                      aria-label={t('links.openExternalAria', {
                        label: link.label.trim() || `${index + 1}`,
                      })}
                    >
                      <OpenInNewOutlinedIcon fontSize="small" />
                    </IconButton>
                  ) : null}
                  <IconButton
                    type="button"
                    size="small"
                    color="error"
                    onClick={() => onRemove(index)}
                    disabled={disabled}
                    aria-label={t('links.removeAria', { index: index + 1 })}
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
          {t('links.limitReached', { max: APPLICANT_PROFILE_LIMITS.maxLinks })}
        </Typography>
      ) : null}
    </Box>
  )
}

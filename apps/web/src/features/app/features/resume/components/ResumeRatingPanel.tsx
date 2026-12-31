import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import CloseIcon from '@mui/icons-material/Close'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import LinearProgress from '@mui/material/LinearProgress'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ResumeTemplateRating } from '../types/resume-templates'
import { SafeMarkdown } from './SafeMarkdown'

interface ResumeRatingPanelProps {
  isRating: boolean
  ratingResult: ResumeTemplateRating | null
  ratingError: string | null
  onCancel: () => void
  onDismiss: () => void
}

function getScoreChipColor(
  rating: number,
): 'success' | 'warning' | 'error' | 'default' {
  if (rating >= 7.5) return 'success'
  if (rating >= 5) return 'warning'
  if (rating >= 1) return 'error'
  return 'default'
}

/**
 * Accessible status and result panel for AI resume rating.
 * Communicates in-progress state politely via `role="status"` / `aria-live="polite"`,
 * supports cancellation, renders LLM output strictly as plain text, and uses
 * `Alert` (`role="alert"`) for error states.
 */
export const ResumeRatingPanel = memo(function ResumeRatingPanel({
  isRating,
  ratingResult,
  ratingError,
  onCancel,
  onDismiss,
}: Readonly<ResumeRatingPanelProps>) {
  const { t } = useTranslation('resume')

  if (isRating) {
    return (
      <Paper
        variant="outlined"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        sx={{ borderRadius: 2, p: 2 }}
      >
        <Stack spacing={1.25}>
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <AutoAwesomeOutlinedIcon
                fontSize="small"
                color="primary"
                aria-hidden="true"
              />
              <Typography variant="body2" color="text.primary">
                {t('rating.progressMessage')}
              </Typography>
            </Stack>
            <Button
              size="small"
              variant="text"
              color="inherit"
              onClick={onCancel}
              sx={{ textTransform: 'none', flexShrink: 0 }}
            >
              {t('rating.cancel')}
            </Button>
          </Stack>
          <LinearProgress aria-label={t('rating.progressLabel')} />
        </Stack>
      </Paper>
    )
  }

  if (ratingError) {
    return (
      <Alert severity="error" onClose={onDismiss} sx={{ borderRadius: 2 }}>
        {ratingError}
      </Alert>
    )
  }

  if (!ratingResult) {
    return null
  }

  const formattedScore = Number.isFinite(ratingResult.rating)
    ? ratingResult.rating.toFixed(1)
    : '0.0'

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label={t('rating.regionLabel')}
      sx={{ borderRadius: 2, p: 2, flexShrink: 0 }}
    >
      <Stack spacing={1}>
        <Stack
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <Stack
            direction="row"
            spacing={1.25}
            role="status"
            aria-live="polite"
            aria-atomic="true"
            sx={{ alignItems: 'center', flexWrap: 'wrap' }}
          >
            <AutoAwesomeOutlinedIcon
              fontSize="small"
              color="primary"
              aria-hidden="true"
            />
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {t('rating.title')}
            </Typography>
            <Chip
              size="small"
              color={getScoreChipColor(ratingResult.rating)}
              label={t('rating.scoreDisplay', { score: formattedScore })}
              aria-label={t('rating.scoreLabel', { score: formattedScore })}
              sx={{ fontWeight: 700 }}
            />
          </Stack>

          <IconButton
            size="small"
            onClick={onDismiss}
            aria-label={t('rating.dismiss')}
          >
            <CloseIcon fontSize="small" aria-hidden="true" />
          </IconButton>
        </Stack>

        <Box
          tabIndex={0}
          aria-label={t('rating.title')}
          sx={{
            maxHeight: { xs: 180, sm: 220 },
            overflowY: 'auto',
            pr: 0.5,
          }}
        >
          <SafeMarkdown content={ratingResult.feedback} />
        </Box>
      </Stack>
    </Paper>
  )
})

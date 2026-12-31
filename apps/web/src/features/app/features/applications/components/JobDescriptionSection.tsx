import AddIcon from '@mui/icons-material/Add'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useUpdateApplication } from '../hooks/use-applications'

/** Matches the API's `MAX_JOB_DESCRIPTION_LENGTH` validation bound. */
const MAX_JOB_DESCRIPTION_LENGTH = 25_000

/** Collapse long job descriptions by default so the detail page stays scannable. */
const COLLAPSE_CHAR_THRESHOLD = 450
const COLLAPSE_LINE_THRESHOLD = 6

interface JobDescriptionEditorProps {
  draft: string
  isSaving: boolean
  onChange: (value: string) => void
  onCancel: () => void
  onSave: () => void
}

function JobDescriptionEditor({
  draft,
  isSaving,
  onChange,
  onCancel,
  onSave,
}: Readonly<JobDescriptionEditorProps>) {
  const { t } = useTranslation('applications')
  const isTooLong = draft.length > MAX_JOB_DESCRIPTION_LENGTH

  return (
    <Card variant="outlined">
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <TextField
          label={t('jobDescription.fieldLabel')}
          placeholder={t('jobDescription.placeholder')}
          value={draft}
          onChange={(event) => onChange(event.target.value)}
          multiline
          minRows={6}
          maxRows={14}
          fullWidth
          autoFocus
          disabled={isSaving}
          error={isTooLong}
          helperText={
            isTooLong
              ? t('jobDescription.tooLong', {
                  max: MAX_JOB_DESCRIPTION_LENGTH.toLocaleString(),
                })
              : t('jobDescription.charCount', {
                  count: draft.length.toLocaleString(),
                  max: MAX_JOB_DESCRIPTION_LENGTH.toLocaleString(),
                })
          }
          slotProps={{
            htmlInput: {
              maxLength: MAX_JOB_DESCRIPTION_LENGTH,
            },
          }}
        />

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 1,
            mt: 1.5,
          }}
        >
          <Button
            size="small"
            variant="outlined"
            onClick={onCancel}
            disabled={isSaving}
            sx={{ textTransform: 'none' }}
          >
            {t('jobDescription.cancel')}
          </Button>
          <Button
            size="small"
            variant="contained"
            onClick={onSave}
            disabled={isSaving || isTooLong}
            sx={{ textTransform: 'none' }}
          >
            {isSaving ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              t('jobDescription.save')
            )}
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}

interface JobDescriptionViewerProps {
  description: string
  contentId: string
  isExpanded: boolean
  onToggleExpand: () => void
}

function JobDescriptionViewer({
  description,
  contentId,
  isExpanded,
  onToggleExpand,
}: Readonly<JobDescriptionViewerProps>) {
  const { t } = useTranslation('applications')
  const isCollapsible =
    description.length > COLLAPSE_CHAR_THRESHOLD ||
    description.split('\n').length > COLLAPSE_LINE_THRESHOLD

  return (
    <Card variant="outlined">
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Typography
          id={contentId}
          variant="body2"
          sx={{
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            ...(isCollapsible && !isExpanded
              ? {
                  display: '-webkit-box',
                  WebkitLineClamp: COLLAPSE_LINE_THRESHOLD,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }
              : {}),
          }}
        >
          {description}
        </Typography>

        {isCollapsible && (
          <Button
            size="small"
            onClick={onToggleExpand}
            endIcon={
              isExpanded ? (
                <ExpandLessIcon sx={{ fontSize: 16 }} />
              ) : (
                <ExpandMoreIcon sx={{ fontSize: 16 }} />
              )
            }
            aria-expanded={isExpanded}
            aria-controls={contentId}
            sx={{ mt: 1, px: 0.5, textTransform: 'none' }}
          >
            {isExpanded
              ? t('jobDescription.showLess')
              : t('jobDescription.showMore')}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

/** Props for {@link JobDescriptionSection}. */
interface JobDescriptionSectionProps {
  /** Application the job description belongs to. */
  applicationId: string
  /** Current saved job description, if any. */
  jobDescription: string | null
  /** Whether the user can add or edit the job description. */
  canEdit: boolean
  /** Reports a result message to the page's snackbar. */
  onSnackbar: (message: string) => void
}

/**
 * Dedicated section on the application detail page for viewing and editing
 * the job posting description (responsibilities, requirements, role context).
 */
export function JobDescriptionSection({
  applicationId,
  jobDescription,
  canEdit,
  onSnackbar,
}: Readonly<JobDescriptionSectionProps>) {
  const { t } = useTranslation('applications')
  const headingId = useId()
  const contentId = useId()

  const updateMutation = useUpdateApplication()

  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)

  const trimmedDescription = jobDescription?.trim() ?? ''
  const hasDescription = trimmedDescription.length > 0

  function startEdit() {
    setDraft(jobDescription ?? '')
    setIsEditing(true)
  }

  function cancelEdit() {
    setIsEditing(false)
    setDraft('')
  }

  async function handleSave() {
    if (draft.length > MAX_JOB_DESCRIPTION_LENGTH) return

    const normalized = draft.trim()

    try {
      await updateMutation.mutateAsync({
        id: applicationId,
        payload: { jobDescription: normalized || null },
      })
      setIsEditing(false)
      onSnackbar(t('messages.jobDescriptionUpdated'))
    } catch {
      onSnackbar(t('messages.jobDescriptionUpdateFailed'))
    }
  }

  return (
    <Box component="section" aria-labelledby={headingId}>
      {/* Section header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <DescriptionOutlinedIcon
          sx={{ fontSize: 20, color: 'text.secondary' }}
          aria-hidden="true"
        />
        <Typography
          id={headingId}
          component="h2"
          variant="subtitle1"
          sx={{ fontWeight: 600 }}
        >
          {t('jobDescription.title')}
        </Typography>
        <Box sx={{ flex: 1 }} />
        {canEdit && !isEditing && (
          <Button
            size="small"
            startIcon={
              hasDescription ? (
                <EditOutlinedIcon sx={{ fontSize: 16 }} />
              ) : (
                <AddIcon sx={{ fontSize: 16 }} />
              )
            }
            onClick={startEdit}
            sx={{ textTransform: 'none' }}
          >
            {hasDescription
              ? t('jobDescription.edit')
              : t('jobDescription.add')}
          </Button>
        )}
      </Box>

      {isEditing && (
        <JobDescriptionEditor
          draft={draft}
          isSaving={updateMutation.isPending}
          onChange={setDraft}
          onCancel={cancelEdit}
          onSave={() => void handleSave()}
        />
      )}

      {!isEditing && !hasDescription && (
        <Box
          sx={{
            py: 3.5,
            px: 2,
            textAlign: 'center',
            border: '1px dashed',
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <DescriptionOutlinedIcon
            sx={{ fontSize: 36, mb: 1, color: 'text.disabled' }}
            aria-hidden="true"
          />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('jobDescription.empty')}
          </Typography>
          {canEdit && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={startEdit}
              sx={{ mt: 1.5, textTransform: 'none' }}
            >
              {t('jobDescription.addJobDescription')}
            </Button>
          )}
        </Box>
      )}

      {!isEditing && hasDescription && (
        <JobDescriptionViewer
          description={trimmedDescription}
          contentId={contentId}
          isExpanded={isExpanded}
          onToggleExpand={() => setIsExpanded((previous) => !previous)}
        />
      )}
    </Box>
  )
}

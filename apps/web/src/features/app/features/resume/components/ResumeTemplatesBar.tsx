import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined'
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Select, { type SelectChangeEvent } from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import { memo } from 'react'
import { useTranslation } from 'react-i18next'
import type { ResumeTemplateSummary } from '../types/resume-templates'

interface ResumeTemplatesBarProps {
  templates: ResumeTemplateSummary[]
  selectedTemplateId: string
  templateName: string
  isLoadingTemplate: boolean
  isSaving: boolean
  isDeleting: boolean
  isRating: boolean
  errorMessage: string | null
  onSelectTemplate: (templateId: string) => void
  onTemplateNameChange: (name: string) => void
  onSave: () => void
  onSaveAsNew: () => void
  onDelete: () => void
  onRate: () => void
}

/**
 * Compact bar above the resume editor for selecting, naming, saving, and
 * deleting saved Lexical resume templates via the API.
 */
export const ResumeTemplatesBar = memo(function ResumeTemplatesBar({
  templates,
  selectedTemplateId,
  templateName,
  isLoadingTemplate,
  isSaving,
  isDeleting,
  isRating,
  errorMessage,
  onSelectTemplate,
  onTemplateNameChange,
  onSave,
  onSaveAsNew,
  onDelete,
  onRate,
}: Readonly<ResumeTemplatesBarProps>) {
  const { t } = useTranslation('resume')
  const isBusy = isLoadingTemplate || isSaving || isDeleting || isRating
  const canSave = templateName.trim().length > 0 && !isBusy
  const canRate = !isBusy

  function handleSelectChange(event: SelectChangeEvent<string>) {
    onSelectTemplate(event.target.value)
  }

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, p: 2 }}>
      <Stack spacing={1.5}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.25}
          sx={{ alignItems: { sm: 'center' } }}
        >
          <Select
            size="small"
            displayEmpty
            value={selectedTemplateId}
            onChange={handleSelectChange}
            disabled={isBusy}
            inputProps={{ 'aria-label': t('templates.selectLabel') }}
            sx={{ minWidth: { xs: '100%', sm: 210 } }}
          >
            <MenuItem value="">{t('templates.newTemplate')}</MenuItem>
            {templates.map((tpl) => (
              <MenuItem key={tpl.id} value={tpl.id}>
                {tpl.name} ({tpl.pageSize})
              </MenuItem>
            ))}
          </Select>

          <TextField
            size="small"
            fullWidth
            value={templateName}
            onChange={(event) => onTemplateNameChange(event.target.value)}
            placeholder={t('templates.namePlaceholder')}
            disabled={isBusy}
            slotProps={{
              htmlInput: {
                maxLength: 120,
                'aria-label': t('templates.nameLabel'),
              },
            }}
          />

          <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
            <Button
              size="small"
              variant="contained"
              disabled={!canSave}
              aria-busy={isSaving}
              startIcon={
                isSaving ? (
                  <CircularProgress
                    size={14}
                    color="inherit"
                    aria-hidden="true"
                  />
                ) : (
                  <SaveOutlinedIcon fontSize="small" aria-hidden="true" />
                )
              }
              onClick={onSave}
              sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
            >
              {selectedTemplateId ? t('templates.update') : t('templates.save')}
            </Button>

            <Button
              size="small"
              variant="outlined"
              disabled={!canRate}
              aria-busy={isRating}
              startIcon={
                isRating ? (
                  <CircularProgress
                    size={14}
                    color="inherit"
                    aria-hidden="true"
                  />
                ) : (
                  <AutoAwesomeOutlinedIcon
                    fontSize="small"
                    aria-hidden="true"
                  />
                )
              }
              onClick={onRate}
              sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
            >
              {isRating ? t('templates.ratingInProgress') : t('templates.rate')}
            </Button>

            {selectedTemplateId && (
              <Tooltip title={t('templates.saveAsNew')}>
                <span>
                  <IconButton
                    size="small"
                    disabled={!canSave}
                    onClick={onSaveAsNew}
                    aria-label={t('templates.saveAsNew')}
                  >
                    <NoteAddOutlinedIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            )}

            {selectedTemplateId && (
              <Tooltip title={t('templates.delete')}>
                <span>
                  <IconButton
                    size="small"
                    color="error"
                    disabled={isBusy}
                    onClick={onDelete}
                    aria-label={t('templates.delete')}
                  >
                    <DeleteOutlinedIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
      </Stack>
    </Paper>
  )
})

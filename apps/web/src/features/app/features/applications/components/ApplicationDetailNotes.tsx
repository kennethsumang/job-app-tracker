import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import NotesOutlinedIcon from '@mui/icons-material/NotesOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useApplicationNotes,
  useCreateApplicationNote,
  useDeleteApplicationNote,
  useUpdateApplicationNote,
} from '../hooks/use-application-notes'
import type { ApplicationNote } from '../services/applications.service'

/** Matches the API's `MAX_NOTE_LENGTH` validation bound. */
const MAX_NOTE_LENGTH = 10_000

/**
 * Formats an ISO timestamp for display in the user's active locale.
 */
function formatNoteDate(value: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(value))
  } catch {
    return value
  }
}

/** Props for {@link ApplicationDetailNotes}. */
interface ApplicationDetailNotesProps {
  /** Application the notes belong to. */
  applicationId: string
  /**
   * Optional legacy single-field note stored on `job_applications.notes`
   * before notes moved to their dedicated section. Rendered read-only when
   * present so existing user data is never silently hidden.
   */
  legacyNotes?: string | null
  /** Whether notes can be added, edited and removed. */
  canEdit: boolean
  /** Reports a result message to the page's snackbar. */
  onSnackbar: (message: string) => void
}

/**
 * Dedicated section on the application detail page for managing personal
 * application notes (list, inline add, inline edit, and delete).
 */
export function ApplicationDetailNotes({
  applicationId,
  legacyNotes,
  canEdit,
  onSnackbar,
}: Readonly<ApplicationDetailNotesProps>) {
  const { t, i18n } = useTranslation('applications')
  const headingId = useId()

  const {
    data: notes = [],
    isPending,
    isError,
  } = useApplicationNotes(applicationId)

  const createMutation = useCreateApplicationNote()
  const updateMutation = useUpdateApplicationNote()
  const deleteMutation = useDeleteApplicationNote()

  const [isAdding, setIsAdding] = useState(false)
  const [newContent, setNewContent] = useState('')
  const [newError, setNewError] = useState<string | null>(null)

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState('')
  const [editError, setEditError] = useState<string | null>(null)

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const trimmedLegacyNotes = legacyNotes?.trim() ?? ''
  const hasAnyNotes = notes.length > 0 || trimmedLegacyNotes.length > 0

  function validateContent(value: string): string | null {
    if (!value.trim()) return t('notes.errors.required')
    if (value.trim().length > MAX_NOTE_LENGTH) {
      return t('notes.errors.tooLong', {
        max: MAX_NOTE_LENGTH.toLocaleString(),
      })
    }
    return null
  }

  function startAdd() {
    setEditingNoteId(null)
    setConfirmDeleteId(null)
    setNewContent('')
    setNewError(null)
    setIsAdding(true)
  }

  function cancelAdd() {
    setIsAdding(false)
    setNewContent('')
    setNewError(null)
  }

  async function handleCreate() {
    const error = validateContent(newContent)
    if (error) {
      setNewError(error)
      return
    }

    setNewError(null)
    try {
      await createMutation.mutateAsync({
        applicationId,
        payload: { content: newContent.trim() },
      })
      setIsAdding(false)
      setNewContent('')
      onSnackbar(t('messages.noteCreated'))
    } catch {
      onSnackbar(t('messages.noteCreateFailed'))
    }
  }

  function startEdit(note: ApplicationNote) {
    setIsAdding(false)
    setConfirmDeleteId(null)
    setEditingNoteId(note.id)
    setEditContent(note.content)
    setEditError(null)
  }

  function cancelEdit() {
    setEditingNoteId(null)
    setEditContent('')
    setEditError(null)
  }

  async function handleUpdate(noteId: string) {
    const error = validateContent(editContent)
    if (error) {
      setEditError(error)
      return
    }

    setEditError(null)
    try {
      await updateMutation.mutateAsync({
        applicationId,
        noteId,
        payload: { content: editContent.trim() },
      })
      setEditingNoteId(null)
      setEditContent('')
      onSnackbar(t('messages.noteUpdated'))
    } catch {
      onSnackbar(t('messages.noteUpdateFailed'))
    }
  }

  async function handleDelete(noteId: string) {
    try {
      await deleteMutation.mutateAsync({ applicationId, noteId })
      setConfirmDeleteId(null)
      onSnackbar(t('messages.noteDeleted'))
    } catch {
      onSnackbar(t('messages.noteDeleteFailed'))
    }
  }

  return (
    <Box component="section" aria-labelledby={headingId}>
      {/* Section header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <NotesOutlinedIcon
          sx={{ fontSize: 20, color: 'text.secondary' }}
          aria-hidden="true"
        />
        <Typography
          id={headingId}
          component="h2"
          variant="subtitle1"
          sx={{ fontWeight: 600 }}
        >
          {t('notes.title')}
        </Typography>
        <Box sx={{ flex: 1 }} />
        {canEdit && !isAdding && (
          <Button
            size="small"
            startIcon={<AddIcon sx={{ fontSize: 16 }} />}
            onClick={startAdd}
            sx={{ textTransform: 'none' }}
          >
            {t('notes.add')}
          </Button>
        )}
      </Box>

      {/* Inline add form */}
      {isAdding && (
        <Card variant="outlined" sx={{ mb: 1.5 }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <TextField
              label={t('notes.fieldLabel')}
              placeholder={t('notes.placeholder')}
              value={newContent}
              onChange={(event) => {
                setNewContent(event.target.value)
                if (newError) setNewError(null)
              }}
              multiline
              minRows={3}
              maxRows={8}
              fullWidth
              autoFocus
              disabled={createMutation.isPending}
              error={Boolean(newError)}
              helperText={
                newError ??
                t('notes.charCount', {
                  count: newContent.length.toLocaleString(),
                  max: MAX_NOTE_LENGTH.toLocaleString(),
                })
              }
              slotProps={{
                htmlInput: {
                  maxLength: MAX_NOTE_LENGTH,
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
                onClick={cancelAdd}
                disabled={createMutation.isPending}
                sx={{ textTransform: 'none' }}
              >
                {t('notes.cancel')}
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={() => void handleCreate()}
                disabled={createMutation.isPending}
                sx={{ textTransform: 'none' }}
              >
                {createMutation.isPending ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  t('notes.save')
                )}
              </Button>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Loading */}
      {isPending && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
          <CircularProgress size={24} aria-label={t('notes.loading')} />
        </Box>
      )}

      {/* Error */}
      {isError && !isPending && (
        <Typography
          role="alert"
          variant="body2"
          sx={{ py: 2, textAlign: 'center', color: 'error.main' }}
        >
          {t('notes.loadError')}
        </Typography>
      )}

      {/* Empty state */}
      {!isPending && !isError && !hasAnyNotes && !isAdding && (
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
          <NotesOutlinedIcon
            sx={{ fontSize: 36, mb: 1, color: 'text.disabled' }}
            aria-hidden="true"
          />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('notes.empty')}
          </Typography>
          {canEdit && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon sx={{ fontSize: 14 }} />}
              onClick={startAdd}
              sx={{ mt: 1.5, textTransform: 'none' }}
            >
              {t('notes.addNote')}
            </Button>
          )}
        </Box>
      )}

      {/* Notes list */}
      {!isPending &&
        !isError &&
        notes.map((note) => {
          const isEditingThis = editingNoteId === note.id
          const isConfirmingDelete = confirmDeleteId === note.id
          const timestampLabel = formatNoteDate(note.updatedAt, i18n.language)

          return (
            <Card key={note.id} variant="outlined" sx={{ mb: 1 }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                {isEditingThis ? (
                  <>
                    <TextField
                      label={t('notes.editFieldLabel')}
                      value={editContent}
                      onChange={(event) => {
                        setEditContent(event.target.value)
                        if (editError) setEditError(null)
                      }}
                      multiline
                      minRows={3}
                      maxRows={8}
                      fullWidth
                      autoFocus
                      disabled={updateMutation.isPending}
                      error={Boolean(editError)}
                      helperText={
                        editError ??
                        t('notes.charCount', {
                          count: editContent.length.toLocaleString(),
                          max: MAX_NOTE_LENGTH.toLocaleString(),
                        })
                      }
                      slotProps={{
                        htmlInput: {
                          maxLength: MAX_NOTE_LENGTH,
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
                        onClick={cancelEdit}
                        disabled={updateMutation.isPending}
                        sx={{ textTransform: 'none' }}
                      >
                        {t('notes.cancel')}
                      </Button>
                      <Button
                        size="small"
                        variant="contained"
                        onClick={() => void handleUpdate(note.id)}
                        disabled={updateMutation.isPending}
                        sx={{ textTransform: 'none' }}
                      >
                        {updateMutation.isPending ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : (
                          t('notes.save')
                        )}
                      </Button>
                    </Box>
                  </>
                ) : (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 1.5,
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                      >
                        {note.content}
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          display: 'block',
                          mt: 0.75,
                          color: 'text.secondary',
                        }}
                      >
                        {timestampLabel}
                      </Typography>
                    </Box>

                    {canEdit && (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          flexShrink: 0,
                        }}
                      >
                        {isConfirmingDelete ? (
                          <>
                            <Button
                              size="small"
                              variant="text"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={deleteMutation.isPending}
                              sx={{ textTransform: 'none', minWidth: 0 }}
                            >
                              {t('notes.cancel')}
                            </Button>
                            <Button
                              size="small"
                              color="error"
                              variant="contained"
                              onClick={() => void handleDelete(note.id)}
                              disabled={deleteMutation.isPending}
                              sx={{ textTransform: 'none', minWidth: 0 }}
                            >
                              {deleteMutation.isPending ? (
                                <CircularProgress size={14} color="inherit" />
                              ) : (
                                t('notes.confirmDelete')
                              )}
                            </Button>
                          </>
                        ) : (
                          <>
                            <Tooltip title={t('notes.edit')}>
                              <IconButton
                                size="small"
                                onClick={() => startEdit(note)}
                                aria-label={t('notes.editLabel')}
                              >
                                <EditOutlinedIcon sx={{ fontSize: 16 }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title={t('notes.delete')}>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => setConfirmDeleteId(note.id)}
                                aria-label={t('notes.deleteLabel')}
                              >
                                <DeleteOutlineRoundedIcon
                                  sx={{ fontSize: 16 }}
                                />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </Box>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>
          )
        })}

      {/* Legacy single-field note (read-only fallback if pre-existing data exists) */}
      {!isPending && !isError && trimmedLegacyNotes.length > 0 && (
        <Card variant="outlined" sx={{ mb: 1 }}>
          <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
            <Typography
              variant="body2"
              sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
            >
              {trimmedLegacyNotes}
            </Typography>
          </CardContent>
        </Card>
      )}
    </Box>
  )
}

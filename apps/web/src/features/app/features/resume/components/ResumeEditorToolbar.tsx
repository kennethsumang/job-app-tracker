import {
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
} from '@lexical/list'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter'
import FormatAlignJustifyIcon from '@mui/icons-material/FormatAlignJustify'
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft'
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight'
import FormatBoldIcon from '@mui/icons-material/FormatBold'
import FormatItalicIcon from '@mui/icons-material/FormatItalic'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered'
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined'
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined'
import RedoIcon from '@mui/icons-material/Redo'
import StrikethroughSIcon from '@mui/icons-material/StrikethroughS'
import UndoIcon from '@mui/icons-material/Undo'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Select, { type SelectChangeEvent } from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import {
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  COMMAND_PRIORITY_CRITICAL,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
  REDO_COMMAND,
  type SerializedEditorState,
  UNDO_COMMAND,
} from 'lexical'
import { memo, useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  RESUME_PAGE_SIZE_OPTIONS,
  type ResumePageSize,
} from '../constants/pageSizes'
import {
  type Alignment,
  applyBlockTypeToSelection,
  applyFontSizeToSelection,
  type EditorSelectionFormatState,
  FONT_SIZE_OPTIONS,
  HEADING_OPTIONS,
  readSelectionFormatState,
  type TextBlockType,
} from '../lib/editor'

interface ToolbarState extends EditorSelectionFormatState {
  canUndo: boolean
  canRedo: boolean
}

const INITIAL_TOOLBAR_STATE: ToolbarState = {
  canUndo: false,
  canRedo: false,
  isBold: false,
  isItalic: false,
  isUnderline: false,
  isStrikethrough: false,
  blockType: 'paragraph',
  fontSize: '11pt',
  alignment: 'left',
}

function resolveToolbarSelectBlockType(
  blockType: ToolbarState['blockType'],
): TextBlockType | '' {
  if (blockType === 'mixed') return ''
  if (blockType === 'bullet' || blockType === 'number') return 'paragraph'
  return blockType
}

interface ToolbarDocumentActionsProps {
  onPreview?: () => void
  onGeneratePdf?: () => void
  isGeneratingPdf: boolean
}

function ToolbarDocumentActions({
  onPreview,
  onGeneratePdf,
  isGeneratingPdf,
}: Readonly<ToolbarDocumentActionsProps>) {
  const { t } = useTranslation('resume')

  if (!onPreview && !onGeneratePdf) {
    return null
  }

  return (
    <Stack direction="row" spacing={0.75} sx={{ ml: 'auto' }}>
      {onPreview && (
        <Button
          size="small"
          variant="outlined"
          startIcon={<VisibilityOutlinedIcon fontSize="small" />}
          onClick={onPreview}
          sx={{ textTransform: 'none' }}
        >
          {t('toolbar.preview')}
        </Button>
      )}
      {onGeneratePdf && (
        <Button
          size="small"
          variant="contained"
          disabled={isGeneratingPdf}
          startIcon={
            isGeneratingPdf ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <PictureAsPdfOutlinedIcon fontSize="small" />
            )
          }
          onClick={onGeneratePdf}
          sx={{ textTransform: 'none' }}
        >
          {isGeneratingPdf ? t('toolbar.generating') : t('toolbar.generate')}
        </Button>
      )}
    </Stack>
  )
}

interface ResumeEditorToolbarProps {
  /** Active page size used for document preview and PDF generation. */
  pageSize: ResumePageSize
  /** Called when the user changes the page size. */
  onPageSizeChange: (pageSize: ResumePageSize) => void
  /** Called when the user clicks Preview with the current serialized editor state. */
  onPreview?: (editorStateJson: SerializedEditorState) => void
  /** Called when the user clicks Generate to produce and open a PDF. */
  onGeneratePdf?: (editorStateJson: SerializedEditorState) => void
  /** Disables the Generate button while a PDF is being generated. */
  isGeneratingPdf?: boolean
}

/**
 * Minimal formatting toolbar for the Lexical resume editor.
 */
export const ResumeEditorToolbar = memo(function ResumeEditorToolbar({
  pageSize,
  onPageSizeChange,
  onPreview,
  onGeneratePdf,
  isGeneratingPdf = false,
}: Readonly<ResumeEditorToolbarProps>) {
  const { t } = useTranslation('resume')
  const [editor] = useLexicalComposerContext()
  const [state, setState] = useState<ToolbarState>(INITIAL_TOOLBAR_STATE)

  const syncToolbar = useCallback(() => {
    const selectionState = readSelectionFormatState()
    if (!selectionState) return

    setState((prev) => {
      if (
        prev.isBold === selectionState.isBold &&
        prev.isItalic === selectionState.isItalic &&
        prev.isUnderline === selectionState.isUnderline &&
        prev.isStrikethrough === selectionState.isStrikethrough &&
        prev.blockType === selectionState.blockType &&
        prev.fontSize === selectionState.fontSize &&
        prev.alignment === selectionState.alignment
      ) {
        return prev
      }
      return {
        ...prev,
        ...selectionState,
      }
    })
  }, [])

  useEffect(() => {
    editor.getEditorState().read(() => {
      syncToolbar()
    })

    const unsubUpdate = editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        syncToolbar()
      })
    })
    const unsubUndo = editor.registerCommand(
      CAN_UNDO_COMMAND,
      (payload) => {
        setState((prev) =>
          prev.canUndo === payload ? prev : { ...prev, canUndo: payload },
        )
        return false
      },
      COMMAND_PRIORITY_CRITICAL,
    )
    const unsubRedo = editor.registerCommand(
      CAN_REDO_COMMAND,
      (payload) => {
        setState((prev) =>
          prev.canRedo === payload ? prev : { ...prev, canRedo: payload },
        )
        return false
      },
      COMMAND_PRIORITY_CRITICAL,
    )

    return () => {
      unsubUpdate()
      unsubUndo()
      unsubRedo()
    }
  }, [editor, syncToolbar])

  function handleBlockTypeChange(event: SelectChangeEvent<string>) {
    const target = event.target.value as TextBlockType
    if (!target) return
    editor.update(() => {
      applyBlockTypeToSelection(target)
    })
  }

  function handleFontSizeChange(event: SelectChangeEvent<string>) {
    const nextSize = event.target.value
    editor.update(() => {
      applyFontSizeToSelection(nextSize)
    })
  }

  function toggleList(type: 'bullet' | 'number') {
    if (state.blockType === type) {
      editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
      return
    }
    editor.dispatchCommand(
      type === 'bullet'
        ? INSERT_UNORDERED_LIST_COMMAND
        : INSERT_ORDERED_LIST_COMMAND,
      undefined,
    )
  }

  function applyAlignment(alignment: Alignment) {
    editor.dispatchCommand(FORMAT_ELEMENT_COMMAND, alignment)
  }

  const selectedTextBlock = resolveToolbarSelectBlockType(state.blockType)

  return (
    <Box
      role="toolbar"
      aria-label={t('toolbar.label')}
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 0.5,
        px: 1.5,
        py: 1,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Select
        size="small"
        displayEmpty
        value={selectedTextBlock}
        onChange={handleBlockTypeChange}
        inputProps={{ 'aria-label': t('toolbar.blockType') }}
        renderValue={(selected) =>
          selected ? t(`toolbar.blocks.${selected}`) : '—'
        }
        sx={{
          minWidth: 132,
          '& .MuiSelect-select': {
            py: 0.5,
            fontSize: '0.85rem',
          },
        }}
      >
        {HEADING_OPTIONS.map((option) => (
          <MenuItem key={option} value={option}>
            {t(`toolbar.blocks.${option}`)}
          </MenuItem>
        ))}
      </Select>

      <Select
        size="small"
        displayEmpty
        value={FONT_SIZE_OPTIONS.includes(state.fontSize) ? state.fontSize : ''}
        onChange={handleFontSizeChange}
        inputProps={{ 'aria-label': t('toolbar.fontSize') }}
        renderValue={(selected) => selected || state.fontSize || '—'}
        sx={{
          minWidth: 84,
          '& .MuiSelect-select': {
            py: 0.5,
            fontSize: '0.85rem',
          },
        }}
      >
        {FONT_SIZE_OPTIONS.map((size) => (
          <MenuItem key={size} value={size}>
            {size}
          </MenuItem>
        ))}
      </Select>

      <Select
        size="small"
        value={pageSize}
        onChange={(event) =>
          onPageSizeChange(event.target.value as ResumePageSize)
        }
        inputProps={{ 'aria-label': t('toolbar.pageSize') }}
        sx={{
          minWidth: 92,
          '& .MuiSelect-select': {
            py: 0.5,
            fontSize: '0.85rem',
          },
        }}
      >
        {RESUME_PAGE_SIZE_OPTIONS.map((option) => (
          <MenuItem key={option.id} value={option.id}>
            {option.label}
          </MenuItem>
        ))}
      </Select>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      <Tooltip title={t('toolbar.bold')}>
        <IconButton
          size="small"
          color={state.isBold ? 'primary' : 'default'}
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}
          aria-label={t('toolbar.bold')}
          aria-pressed={state.isBold}
        >
          <FormatBoldIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('toolbar.italic')}>
        <IconButton
          size="small"
          color={state.isItalic ? 'primary' : 'default'}
          onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}
          aria-label={t('toolbar.italic')}
          aria-pressed={state.isItalic}
        >
          <FormatItalicIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('toolbar.underline')}>
        <IconButton
          size="small"
          color={state.isUnderline ? 'primary' : 'default'}
          onClick={() =>
            editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline')
          }
          aria-label={t('toolbar.underline')}
          aria-pressed={state.isUnderline}
        >
          <FormatUnderlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('toolbar.strikethrough')}>
        <IconButton
          size="small"
          color={state.isStrikethrough ? 'primary' : 'default'}
          onClick={() =>
            editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'strikethrough')
          }
          aria-label={t('toolbar.strikethrough')}
          aria-pressed={state.isStrikethrough}
        >
          <StrikethroughSIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      <Tooltip title={t('toolbar.alignLeft')}>
        <IconButton
          size="small"
          color={state.alignment === 'left' ? 'primary' : 'default'}
          onClick={() => applyAlignment('left')}
          aria-label={t('toolbar.alignLeft')}
          aria-pressed={state.alignment === 'left'}
        >
          <FormatAlignLeftIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('toolbar.alignCenter')}>
        <IconButton
          size="small"
          color={state.alignment === 'center' ? 'primary' : 'default'}
          onClick={() => applyAlignment('center')}
          aria-label={t('toolbar.alignCenter')}
          aria-pressed={state.alignment === 'center'}
        >
          <FormatAlignCenterIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('toolbar.alignRight')}>
        <IconButton
          size="small"
          color={state.alignment === 'right' ? 'primary' : 'default'}
          onClick={() => applyAlignment('right')}
          aria-label={t('toolbar.alignRight')}
          aria-pressed={state.alignment === 'right'}
        >
          <FormatAlignRightIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('toolbar.alignJustify')}>
        <IconButton
          size="small"
          color={state.alignment === 'justify' ? 'primary' : 'default'}
          onClick={() => applyAlignment('justify')}
          aria-label={t('toolbar.alignJustify')}
          aria-pressed={state.alignment === 'justify'}
        >
          <FormatAlignJustifyIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      <Tooltip title={t('toolbar.bulletList')}>
        <IconButton
          size="small"
          color={state.blockType === 'bullet' ? 'primary' : 'default'}
          onClick={() => toggleList('bullet')}
          aria-label={t('toolbar.bulletList')}
          aria-pressed={state.blockType === 'bullet'}
        >
          <FormatListBulletedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('toolbar.numberedList')}>
        <IconButton
          size="small"
          color={state.blockType === 'number' ? 'primary' : 'default'}
          onClick={() => toggleList('number')}
          aria-label={t('toolbar.numberedList')}
          aria-pressed={state.blockType === 'number'}
        >
          <FormatListNumberedIcon fontSize="small" />
        </IconButton>
      </Tooltip>

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      <Tooltip title={t('toolbar.undo')}>
        <span>
          <IconButton
            size="small"
            disabled={!state.canUndo}
            onClick={() => editor.dispatchCommand(UNDO_COMMAND, undefined)}
            aria-label={t('toolbar.undo')}
          >
            <UndoIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
      <Tooltip title={t('toolbar.redo')}>
        <span>
          <IconButton
            size="small"
            disabled={!state.canRedo}
            onClick={() => editor.dispatchCommand(REDO_COMMAND, undefined)}
            aria-label={t('toolbar.redo')}
          >
            <RedoIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>

      <ToolbarDocumentActions
        onPreview={
          onPreview
            ? () => onPreview(editor.getEditorState().toJSON())
            : undefined
        }
        onGeneratePdf={
          onGeneratePdf
            ? () => onGeneratePdf(editor.getEditorState().toJSON())
            : undefined
        }
        isGeneratingPdf={isGeneratingPdf}
      />
    </Box>
  )
})

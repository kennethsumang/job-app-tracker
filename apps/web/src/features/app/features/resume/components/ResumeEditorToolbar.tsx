import {
  $isListNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  REMOVE_LIST_COMMAND,
} from '@lexical/list'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import {
  $createHeadingNode,
  $isHeadingNode,
  type HeadingTagType,
} from '@lexical/rich-text'
import {
  $getSelectionStyleValueForProperty,
  $patchStyleText,
  $setBlocksType,
} from '@lexical/selection'
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter'
import FormatAlignJustifyIcon from '@mui/icons-material/FormatAlignJustify'
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft'
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight'
import FormatBoldIcon from '@mui/icons-material/FormatBold'
import FormatItalicIcon from '@mui/icons-material/FormatItalic'
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted'
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered'
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined'
import RedoIcon from '@mui/icons-material/Redo'
import StrikethroughSIcon from '@mui/icons-material/StrikethroughS'
import UndoIcon from '@mui/icons-material/Undo'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Select, { type SelectChangeEvent } from '@mui/material/Select'
import Tooltip from '@mui/material/Tooltip'
import {
  $createParagraphNode,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  COMMAND_PRIORITY_CRITICAL,
  type ElementFormatType,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
  REDO_COMMAND,
  SELECTION_CHANGE_COMMAND,
  type SerializedEditorState,
  UNDO_COMMAND,
} from 'lexical'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

type TextBlockType = 'paragraph' | HeadingTagType
type BlockType = TextBlockType | 'bullet' | 'number'
type Alignment = 'left' | 'center' | 'right' | 'justify'

const HEADING_OPTIONS: readonly TextBlockType[] = [
  'paragraph',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
]

const FONT_SIZE_OPTIONS: readonly string[] = [
  '',
  '10px',
  '12px',
  '14px',
  '16px',
  '18px',
  '20px',
  '24px',
  '28px',
  '32px',
]

interface ToolbarState {
  canUndo: boolean
  canRedo: boolean
  isBold: boolean
  isItalic: boolean
  isUnderline: boolean
  isStrikethrough: boolean
  blockType: BlockType
  fontSize: string
  alignment: Alignment
}

const INITIAL_TOOLBAR_STATE: ToolbarState = {
  canUndo: false,
  canRedo: false,
  isBold: false,
  isItalic: false,
  isUnderline: false,
  isStrikethrough: false,
  blockType: 'paragraph',
  fontSize: '',
  alignment: 'left',
}

function normalizeAlignment(formatType: ElementFormatType): Alignment {
  if (
    formatType === 'center' ||
    formatType === 'right' ||
    formatType === 'justify'
  ) {
    return formatType
  }
  return 'left'
}

interface ResumeEditorToolbarProps {
  /** Called when the user clicks Preview with the current serialized editor state. */
  onPreview?: (editorStateJson: SerializedEditorState) => void
}

/**
 * Minimal formatting toolbar for the Lexical resume editor.
 */
export function ResumeEditorToolbar({
  onPreview,
}: Readonly<ResumeEditorToolbarProps>) {
  const { t } = useTranslation('resume')
  const [editor] = useLexicalComposerContext()
  const [state, setState] = useState<ToolbarState>(INITIAL_TOOLBAR_STATE)

  const syncToolbar = useCallback(() => {
    const selection = $getSelection()
    if (!$isRangeSelection(selection)) return

    const anchorNode = selection.anchor.getNode()
    const topElement =
      anchorNode.getKey() === 'root'
        ? anchorNode
        : anchorNode.getTopLevelElementOrThrow()

    let blockType: BlockType = 'paragraph'
    if ($isHeadingNode(topElement)) {
      blockType = topElement.getTag()
    } else if ($isListNode(topElement)) {
      blockType = topElement.getListType() === 'number' ? 'number' : 'bullet'
    }

    const parent = anchorNode.getParent()
    const alignmentNode = $isElementNode(parent) ? parent : topElement
    const alignment = $isElementNode(alignmentNode)
      ? normalizeAlignment(alignmentNode.getFormatType())
      : 'left'

    const fontSize = $getSelectionStyleValueForProperty(
      selection,
      'font-size',
      '',
    )

    setState((prev) => ({
      ...prev,
      isBold: selection.hasFormat('bold'),
      isItalic: selection.hasFormat('italic'),
      isUnderline: selection.hasFormat('underline'),
      isStrikethrough: selection.hasFormat('strikethrough'),
      blockType,
      fontSize,
      alignment,
    }))
  }, [])

  useEffect(() => {
    const unsubUpdate = editor.registerUpdateListener(({ editorState }) => {
      editorState.read(() => {
        syncToolbar()
      })
    })
    const unsubSelection = editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        syncToolbar()
        return false
      },
      COMMAND_PRIORITY_CRITICAL,
    )
    const unsubUndo = editor.registerCommand(
      CAN_UNDO_COMMAND,
      (payload) => {
        setState((prev) => ({ ...prev, canUndo: payload }))
        return false
      },
      COMMAND_PRIORITY_CRITICAL,
    )
    const unsubRedo = editor.registerCommand(
      CAN_REDO_COMMAND,
      (payload) => {
        setState((prev) => ({ ...prev, canRedo: payload }))
        return false
      },
      COMMAND_PRIORITY_CRITICAL,
    )

    return () => {
      unsubUpdate()
      unsubSelection()
      unsubUndo()
      unsubRedo()
    }
  }, [editor, syncToolbar])

  function handleBlockTypeChange(event: SelectChangeEvent<TextBlockType>) {
    const target = event.target.value as TextBlockType
    editor.update(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return

      if (target === 'paragraph') {
        $setBlocksType(selection, () => $createParagraphNode())
      } else {
        $setBlocksType(selection, () => $createHeadingNode(target))
      }
    })
  }

  function handleFontSizeChange(event: SelectChangeEvent<string>) {
    const nextSize = event.target.value
    editor.update(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return
      $patchStyleText(selection, {
        'font-size': nextSize || null,
      })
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

  const selectedTextBlock: TextBlockType =
    state.blockType === 'bullet' || state.blockType === 'number'
      ? 'paragraph'
      : state.blockType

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

      <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

      <Select
        size="small"
        value={selectedTextBlock}
        onChange={handleBlockTypeChange}
        inputProps={{ 'aria-label': t('toolbar.blockType') }}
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
        renderValue={(selected) =>
          selected || state.fontSize || t('toolbar.fontSizeDefault')
        }
        sx={{
          minWidth: 88,
          '& .MuiSelect-select': {
            py: 0.5,
            fontSize: '0.85rem',
          },
        }}
      >
        {FONT_SIZE_OPTIONS.map((size) => (
          <MenuItem key={size || 'default'} value={size}>
            {size || t('toolbar.fontSizeDefault')}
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

      {onPreview && (
        <Button
          size="small"
          variant="outlined"
          startIcon={<VisibilityOutlinedIcon fontSize="small" />}
          onClick={() => onPreview(editor.getEditorState().toJSON())}
          sx={{ ml: 'auto', textTransform: 'none' }}
        >
          {t('toolbar.preview')}
        </Button>
      )}
    </Box>
  )
}

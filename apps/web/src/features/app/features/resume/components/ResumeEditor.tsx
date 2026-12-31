import { ListExtension } from '@lexical/list'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer'
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin'
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin'
import { RichTextExtension } from '@lexical/rich-text'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import {
  $createParagraphNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_HIGH,
  defineExtension,
  type EditorState,
  type EditorThemeClasses,
  INSERT_PARAGRAPH_COMMAND,
  type SerializedEditorState,
} from 'lexical'
import {
  memo,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { useTranslation } from 'react-i18next'
import type { FullApplicantProfile } from '@/features/app/features/applicant-profile'
import {
  DEFAULT_RESUME_PAGE_SIZE,
  RESUME_PAGE_SIZES,
  type ResumePageSize,
} from '../constants/pageSizes'
import { refreshTemplateDataFieldLabels } from '../lib/template-resolver'
import { DataFieldNode } from '../nodes/DataFieldNode'
import { DataListFieldNode } from '../nodes/DataListFieldNode'
import { generateResumePdfBlob } from '../pdf/generateResumePdf'
import { DataFieldTypeaheadPlugin } from '../plugins/DataFieldTypeaheadPlugin'
import { PaginationPlugin } from './PaginationPlugin'
import styles from './ResumeEditor.module.css'
import { ResumeEditorToolbar } from './ResumeEditorToolbar'
import { ResumePreviewDialog } from './ResumePreviewDialog'

/** Imperative handle exposed by {@link ResumeEditor}. */
export interface ResumeEditorHandle {
  /** Parses and applies a serialized Lexical JSON string to the editor. */
  loadJson: (rawJson: string) => void
  /** Returns the current serialized Lexical editor state object. */
  getJson: () => SerializedEditorState
  /** Clears the editor back to a single empty paragraph. */
  clear: () => void
}

interface ResumeEditorProps {
  /** Ref exposing imperative editor actions such as loading JSON. */
  ref?: Ref<ResumeEditorHandle>
  /** Full applicant profile used for `#` suggestions, preview, and PDF generation. */
  applicantProfile: FullApplicantProfile
  /** Controlled page size (optional; defaults to internal A4 state when omitted). */
  pageSize?: ResumePageSize
  /** Called when the user changes page size in the toolbar. */
  onPageSizeChange?: (pageSize: ResumePageSize) => void
  /** Called whenever the editor state changes with the formatted JSON string. */
  onJsonChange?: (serializedJson: string) => void
}

const editorTheme: EditorThemeClasses = {
  paragraph: styles.paragraph,
  heading: {
    h1: styles.h1,
    h2: styles.h2,
    h3: styles.h3,
    h4: styles.h4,
    h5: styles.h5,
    h6: styles.h6,
  },
  list: {
    ul: styles.ul,
    ol: styles.ol,
    listitem: styles.listItem,
  },
  text: {
    bold: styles.textBold,
    italic: styles.textItalic,
    underline: styles.textUnderline,
    strikethrough: styles.textStrikethrough,
    underlineStrikethrough: styles.textUnderlineStrikethrough,
  },
}

const resumeEditorExtension = defineExtension({
  name: 'ResumeEditor',
  namespace: 'ResumeEditor',
  theme: editorTheme,
  nodes: [DataFieldNode, DataListFieldNode],
  dependencies: [RichTextExtension, ListExtension],
  onError: (error: Error) => {
    console.error(error)
  },
})

interface EditorHandlePluginProps {
  editorRef?: Ref<ResumeEditorHandle>
  applicantProfile: FullApplicantProfile
}

function ResetFormatOnNewBlockPlugin() {
  const [editor] = useLexicalComposerContext()

  useEffect(() => {
    return editor.registerCommand(
      INSERT_PARAGRAPH_COMMAND,
      () => {
        queueMicrotask(() => {
          editor.update(() => {
            const selection = $getSelection()
            if ($isRangeSelection(selection) && selection.isCollapsed()) {
              selection.setFormat(0)
            }
          })
        })
        return false
      },
      COMMAND_PRIORITY_HIGH,
    )
  }, [editor])

  return null
}

function EditorHandlePlugin({
  editorRef,
  applicantProfile,
}: Readonly<EditorHandlePluginProps>) {
  const [editor] = useLexicalComposerContext()
  const applicantProfileRef = useRef(applicantProfile)
  applicantProfileRef.current = applicantProfile

  useImperativeHandle(
    editorRef,
    () => ({
      loadJson(rawJson: string) {
        let nextJson = rawJson
        try {
          const parsedJson = JSON.parse(rawJson) as SerializedEditorState
          if (
            parsedJson &&
            typeof parsedJson === 'object' &&
            'root' in parsedJson &&
            parsedJson.root
          ) {
            const refreshed = refreshTemplateDataFieldLabels(
              parsedJson,
              applicantProfileRef.current,
            )
            if (refreshed !== parsedJson) {
              nextJson = JSON.stringify(refreshed)
            }
          }
        } catch {
          // Let Lexical handle invalid JSON parsing errors directly.
        }
        const parsed = editor.parseEditorState(nextJson)
        editor.setEditorState(parsed)
      },
      getJson() {
        return editor.getEditorState().toJSON()
      },
      clear() {
        editor.update(() => {
          const root = $getRoot()
          root.clear()
          root.append($createParagraphNode())
        })
      },
    }),
    [editor],
  )

  return null
}

/**
 * Minimalist Lexical rich-text editor with basic formatting and JSON serialization.
 */
export const ResumeEditor = memo(function ResumeEditor({
  ref,
  applicantProfile,
  pageSize: controlledPageSize,
  onPageSizeChange,
  onJsonChange,
}: Readonly<ResumeEditorProps>) {
  const { t } = useTranslation('resume')
  const [internalPageSize, setInternalPageSize] = useState<ResumePageSize>(
    DEFAULT_RESUME_PAGE_SIZE,
  )
  const pageSize = controlledPageSize ?? internalPageSize
  const pageConfig = RESUME_PAGE_SIZES[pageSize]
  const handlePageSizeChange = useCallback(
    (nextSize: ResumePageSize) => {
      setInternalPageSize(nextSize)
      onPageSizeChange?.(nextSize)
    },
    [onPageSizeChange],
  )
  const [previewState, setPreviewState] =
    useState<SerializedEditorState | null>(null)
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false)
  const lastPdfUrlRef = useRef<string | null>(null)
  const sheetRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return () => {
      if (lastPdfUrlRef.current) {
        URL.revokeObjectURL(lastPdfUrlRef.current)
      }
    }
  }, [])

  const handleChange = useCallback(
    (editorState: EditorState) => {
      onJsonChange?.(JSON.stringify(editorState.toJSON(), null, 2))
    },
    [onJsonChange],
  )

  const handleGeneratePdf = useCallback(
    async (editorStateJson: SerializedEditorState) => {
      setIsGeneratingPdf(true)
      const viewerWindow = window.open('', '_blank')
      try {
        const blob = await generateResumePdfBlob(
          editorStateJson,
          applicantProfile,
          pageSize,
        )
        const blobUrl = URL.createObjectURL(blob)

        if (lastPdfUrlRef.current) {
          URL.revokeObjectURL(lastPdfUrlRef.current)
        }
        lastPdfUrlRef.current = blobUrl

        if (viewerWindow) {
          viewerWindow.location.href = blobUrl
        } else {
          window.open(blobUrl, '_blank', 'noopener,noreferrer')
        }
      } catch (error) {
        viewerWindow?.close()
        console.error('Failed to generate resume PDF:', error)
      } finally {
        setIsGeneratingPdf(false)
      }
    },
    [applicantProfile, pageSize],
  )

  const handleGeneratePdfTrigger = useCallback(
    (stateJson: SerializedEditorState) => {
      void handleGeneratePdf(stateJson)
    },
    [handleGeneratePdf],
  )

  const handleClosePreview = useCallback(() => {
    setPreviewState(null)
  }, [])

  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <LexicalExtensionComposer
          extension={resumeEditorExtension}
          contentEditable={null}
        >
          <ResumeEditorToolbar
            pageSize={pageSize}
            onPageSizeChange={handlePageSizeChange}
            onPreview={setPreviewState}
            onGeneratePdf={handleGeneratePdfTrigger}
            isGeneratingPdf={isGeneratingPdf}
          />
          <Box
            sx={{
              position: 'relative',
              flex: 1,
              minHeight: 0,
              overflow: 'auto',
              p: 3,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
              bgcolor: 'action.hover',
            }}
          >
            <Box
              ref={sheetRef}
              sx={{
                position: 'relative',
                flexShrink: 0,
                boxSizing: 'border-box',
                width: pageConfig.widthCss,
                minHeight: pageConfig.minHeightCss,
                bgcolor: 'background.paper',
                color: 'text.primary',
                border: 1,
                borderColor: 'divider',
                borderRadius: 0.5,
              }}
            >
              <ContentEditable
                className={styles.contentEditable}
                aria-label={t('editor.ariaLabel')}
                aria-placeholder={t('editor.placeholder')}
                placeholder={
                  <div className={styles.placeholder}>
                    {t('editor.placeholder')}
                  </div>
                }
              />
              <PaginationPlugin
                sheetRef={sheetRef}
                pageHeightPx={pageConfig.heightPx}
              />
            </Box>
            <HistoryPlugin />
            <ResetFormatOnNewBlockPlugin />
            {onJsonChange && <OnChangePlugin onChange={handleChange} />}
            <DataFieldTypeaheadPlugin applicantProfile={applicantProfile} />
            <EditorHandlePlugin
              editorRef={ref}
              applicantProfile={applicantProfile}
            />
          </Box>
        </LexicalExtensionComposer>
      </Paper>

      <ResumePreviewDialog
        open={previewState !== null}
        onClose={handleClosePreview}
        editorStateJson={previewState}
        applicantProfile={applicantProfile}
        pageSize={pageSize}
        theme={editorTheme}
      />
    </>
  )
})

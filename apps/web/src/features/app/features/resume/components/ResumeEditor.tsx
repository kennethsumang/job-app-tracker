import { ListExtension } from '@lexical/list'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer'
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin'
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin'
import { RichTextExtension } from '@lexical/rich-text'
import Paper from '@mui/material/Paper'
import {
  defineExtension,
  type EditorState,
  type EditorThemeClasses,
  type SerializedEditorState,
} from 'lexical'
import { type Ref, useImperativeHandle, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ApplicantProfile } from '@/features/app/features/applicant-profile'
import { DataFieldNode } from '../nodes/DataFieldNode'
import { DataFieldTypeaheadPlugin } from '../plugins/DataFieldTypeaheadPlugin'
import styles from './ResumeEditor.module.css'
import { ResumeEditorToolbar } from './ResumeEditorToolbar'
import { ResumePreviewDialog } from './ResumePreviewDialog'

/** Imperative handle exposed by {@link ResumeEditor}. */
export interface ResumeEditorHandle {
  /** Parses and applies a serialized Lexical JSON string to the editor. */
  loadJson: (rawJson: string) => void
}

interface ResumeEditorProps {
  /** Ref exposing imperative editor actions such as loading JSON. */
  ref?: Ref<ResumeEditorHandle>
  /** Applicant profile used to resolve data fields in document preview. */
  applicantProfile: ApplicantProfile
  /** Called whenever the editor state changes with the formatted JSON string. */
  onJsonChange: (serializedJson: string) => void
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
  nodes: [DataFieldNode],
  dependencies: [RichTextExtension, ListExtension],
  onError: (error: Error) => {
    console.error(error)
  },
})

interface EditorHandlePluginProps {
  editorRef?: Ref<ResumeEditorHandle>
}

function EditorHandlePlugin({ editorRef }: Readonly<EditorHandlePluginProps>) {
  const [editor] = useLexicalComposerContext()

  useImperativeHandle(
    editorRef,
    () => ({
      loadJson(rawJson: string) {
        const parsed = editor.parseEditorState(rawJson)
        editor.setEditorState(parsed)
      },
    }),
    [editor],
  )

  return null
}

/**
 * Minimalist Lexical rich-text editor with basic formatting and JSON serialization.
 */
export function ResumeEditor({
  ref,
  applicantProfile,
  onJsonChange,
}: Readonly<ResumeEditorProps>) {
  const { t } = useTranslation('resume')
  const [previewState, setPreviewState] =
    useState<SerializedEditorState | null>(null)

  function handleChange(editorState: EditorState) {
    onJsonChange(JSON.stringify(editorState.toJSON(), null, 2))
  }

  return (
    <>
      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <LexicalExtensionComposer
          extension={resumeEditorExtension}
          contentEditable={null}
        >
          <ResumeEditorToolbar onPreview={setPreviewState} />
          <div className={styles.editorSurface}>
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
            <HistoryPlugin />
            <OnChangePlugin onChange={handleChange} />
            <DataFieldTypeaheadPlugin />
            <EditorHandlePlugin editorRef={ref} />
          </div>
        </LexicalExtensionComposer>
      </Paper>

      <ResumePreviewDialog
        open={previewState !== null}
        onClose={() => setPreviewState(null)}
        editorStateJson={previewState}
        applicantProfile={applicantProfile}
        theme={editorTheme}
      />
    </>
  )
}

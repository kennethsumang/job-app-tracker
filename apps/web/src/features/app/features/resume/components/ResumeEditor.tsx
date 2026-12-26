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
} from 'lexical'
import { type Ref, useImperativeHandle } from 'react'
import { useTranslation } from 'react-i18next'
import styles from './ResumeEditor.module.css'
import { ResumeEditorToolbar } from './ResumeEditorToolbar'

/** Imperative handle exposed by {@link ResumeEditor}. */
export interface ResumeEditorHandle {
  /** Parses and applies a serialized Lexical JSON string to the editor. */
  loadJson: (rawJson: string) => void
}

interface ResumeEditorProps {
  /** Ref exposing imperative editor actions such as loading JSON. */
  ref?: Ref<ResumeEditorHandle>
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
  onJsonChange,
}: Readonly<ResumeEditorProps>) {
  const { t } = useTranslation('resume')

  function handleChange(editorState: EditorState) {
    onJsonChange(JSON.stringify(editorState.toJSON(), null, 2))
  }

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <LexicalExtensionComposer
        extension={resumeEditorExtension}
        contentEditable={null}
      >
        <ResumeEditorToolbar />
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
          <EditorHandlePlugin editorRef={ref} />
        </div>
      </LexicalExtensionComposer>
    </Paper>
  )
}

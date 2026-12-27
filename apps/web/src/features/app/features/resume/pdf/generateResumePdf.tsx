import type { SerializedEditorState } from 'lexical'
import type { FullApplicantProfile } from '@/features/app/features/applicant-profile'
import type { ResumePageSize } from '../constants/pageSizes'
import { resolveResumeTemplate } from '../lib/template-resolver'

/**
 * Resolves all applicant profile data fields in the Lexical template and
 * generates a PDF Blob sized to `pageSize`.
 */
export async function generateResumePdfBlob(
  editorStateJson: SerializedEditorState,
  applicantProfile: FullApplicantProfile,
  pageSize: ResumePageSize,
): Promise<Blob> {
  const [{ pdf }, { ResumePdfDocument }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('./ResumePdfDocument'),
  ])

  const resolvedState = resolveResumeTemplate(editorStateJson, applicantProfile)
  return pdf(
    <ResumePdfDocument editorStateJson={resolvedState} pageSize={pageSize} />,
  ).toBlob()
}

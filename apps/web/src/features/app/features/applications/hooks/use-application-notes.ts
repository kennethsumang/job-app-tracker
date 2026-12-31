import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  type ApplicationNote,
  applicationsService,
  type CreateNotePayload,
  type UpdateNotePayload,
} from '@/features/app/features/applications/services/applications.service'

/** Cache keys for the application notes domain. */
export const applicationNotesKeys = {
  all: ['application-notes'] as const,
  byApplication: (applicationId: string) =>
    [...applicationNotesKeys.all, applicationId] as const,
}

/** Fetches personal notes for an application (newest first). */
export function useApplicationNotes(applicationId: string) {
  return useQuery<ApplicationNote[]>({
    queryKey: applicationNotesKeys.byApplication(applicationId),
    queryFn: () => applicationsService.fetchNotes(applicationId),
    enabled: Boolean(applicationId),
  })
}

/** Creates a note on an application and refreshes its notes list. */
export function useCreateApplicationNote() {
  const queryClient = useQueryClient()

  return useMutation<
    ApplicationNote,
    Error,
    { applicationId: string; payload: CreateNotePayload }
  >({
    mutationFn: ({ applicationId, payload }) =>
      applicationsService.createNote(applicationId, payload),
    onSuccess: (_data, { applicationId }) => {
      void queryClient.invalidateQueries({
        queryKey: applicationNotesKeys.byApplication(applicationId),
      })
    },
    throwOnError: false,
  })
}

/** Updates a note on an application and refreshes its notes list. */
export function useUpdateApplicationNote() {
  const queryClient = useQueryClient()

  return useMutation<
    ApplicationNote,
    Error,
    { applicationId: string; noteId: string; payload: UpdateNotePayload }
  >({
    mutationFn: ({ applicationId, noteId, payload }) =>
      applicationsService.updateNote(applicationId, noteId, payload),
    onSuccess: (_data, { applicationId }) => {
      void queryClient.invalidateQueries({
        queryKey: applicationNotesKeys.byApplication(applicationId),
      })
    },
    throwOnError: false,
  })
}

/** Deletes a note on an application and refreshes its notes list. */
export function useDeleteApplicationNote() {
  const queryClient = useQueryClient()

  return useMutation<void, Error, { applicationId: string; noteId: string }>({
    mutationFn: ({ applicationId, noteId }) =>
      applicationsService.deleteNote(applicationId, noteId),
    onSuccess: (_data, { applicationId }) => {
      void queryClient.invalidateQueries({
        queryKey: applicationNotesKeys.byApplication(applicationId),
      })
    },
    throwOnError: false,
  })
}

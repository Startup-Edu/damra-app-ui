import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import { examService } from "../_services/exam.service"
import type {
  ExamListParams,
  ExamPayload,
  ExamStatus,
  RegistrationStatus,
} from "../_types/exam.types"

const KEY = ["exams"] as const

export function useExamsQuery(params: ExamListParams) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => examService.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useExamQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: () => examService.get(id),
    enabled,
  })
}

export function useExamStatsQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: [...KEY, id, "stats"],
    queryFn: () => examService.stats(id),
    enabled,
  })
}

export function useExamRegistrationsQuery(
  id: string,
  p: {
    page: number
    limit: number
    status?: RegistrationStatus
    search?: string
  },
  enabled = true
) {
  return useQuery({
    queryKey: [...KEY, id, "registrations", p],
    queryFn: () => examService.registrations(id, p),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useExamResultsQuery(
  id: string,
  p: { page: number; limit: number },
  enabled = true
) {
  return useQuery({
    queryKey: [...KEY, id, "results", p],
    queryFn: () => examService.results(id, p),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useExamResultDetailQuery(
  id: string,
  registrationId: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: [...KEY, id, "result", registrationId],
    queryFn: () => examService.resultDetail(id, registrationId!),
    enabled: enabled && !!registrationId,
  })
}

export function useSaveExamMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: ExamPayload }) =>
      id ? examService.update(id, data) : examService.create(data),
    onSuccess: (_r, { id }) => {
      toast.success(id ? "Exam updated" : "Exam created")
      qc.invalidateQueries({ queryKey: KEY })
    },
  })
}

export function useDeleteExamMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => examService.remove(id),
    onSuccess: () => {
      toast.success("Exam deleted")
      qc.invalidateQueries({ queryKey: KEY })
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useExamStatusMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ExamStatus }) =>
      examService.update(id, { status }),
    onSuccess: () => {
      toast.success("Status updated")
      qc.invalidateQueries({ queryKey: KEY })
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function usePublishResultsMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, publish }: { id: string; publish: boolean }) =>
      publish ? examService.publish(id) : examService.unpublish(id),
    onSuccess: (_r, { publish }) => {
      toast.success(
        publish
          ? "Results published — players can now see their rank"
          : "Results hidden from players"
      )
      qc.invalidateQueries({ queryKey: KEY })
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useExportResultsMutation() {
  return useMutation({
    mutationFn: (id: string) => examService.exportCsv(id),
    onSuccess: (filename) => toast.success(`Downloaded ${filename}`),
    onError: (e: Error) => toast.error(e.message),
  })
}

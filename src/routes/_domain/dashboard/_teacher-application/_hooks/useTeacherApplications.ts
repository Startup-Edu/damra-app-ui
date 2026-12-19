import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import { teacherApplicationService } from "../_services/teacherApplication.service"
import type { TeacherApplicationListParams } from "../_types/teacherApplication.types"

const KEY = ["teacher-applications"] as const

export function useTeacherApplicationsQuery(
  params: TeacherApplicationListParams
) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => teacherApplicationService.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useTeacherApplicationStatsQuery(enabled = true) {
  return useQuery({
    queryKey: [...KEY, "stats"],
    queryFn: () => teacherApplicationService.stats(),
    enabled,
    staleTime: 30 * 1000,
  })
}

export function useApproveTeacherMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => teacherApplicationService.approve(id),
    onSuccess: (res) => {
      toast.success(`${res.data.name} can now sign in`)
      qc.invalidateQueries({ queryKey: KEY })
    },
    onError: (error: Error) =>
      toast.error(error.message || "Failed to approve"),
  })
}

export function useRejectTeacherMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      teacherApplicationService.reject(id, reason),
    onSuccess: (res) => {
      toast.success(`${res.data.name}'s application was rejected`)
      qc.invalidateQueries({ queryKey: KEY })
    },
  })
}

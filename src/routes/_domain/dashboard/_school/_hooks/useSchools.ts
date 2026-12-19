import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import { schoolService } from "../_services/school.service"
import type { SchoolListParams, SchoolPayload } from "../_types/school.types"

const KEY = ["schools"] as const

export function useSchoolsQuery(params: SchoolListParams) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => schoolService.list(params),
    placeholderData: keepPreviousData,
  })
}

/** Searchable picker of active schools (selects, filters, sign-up). */
export function useSchoolOptionsQuery(search: string, enabled = true) {
  return useQuery({
    queryKey: [...KEY, "options", search],
    queryFn: () => schoolService.lookup(search, 50),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  })
}

export function useSaveSchoolMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: SchoolPayload }) =>
      id ? schoolService.update(id, data) : schoolService.create(data),
    onSuccess: (_res, { id }) => {
      toast.success(id ? "School updated" : "School created")
      qc.invalidateQueries({ queryKey: KEY })
    },
  })
}

export function useDeleteSchoolMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => schoolService.remove(id),
    onSuccess: () => {
      toast.success("School deleted")
      qc.invalidateQueries({ queryKey: KEY })
    },
    onError: (error: Error) =>
      toast.error(error.message || "Failed to delete school"),
  })
}

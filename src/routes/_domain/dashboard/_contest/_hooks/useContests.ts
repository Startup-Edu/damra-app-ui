import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import { apiClient } from "@/api/client"
import { toParams, type ApiEnvelope, type Paginated } from "@/api/types"
import type {
  ContestItem,
  ContestListParams,
  ContestPayload,
  ContestPlayer,
} from "../_types/contest.types"

const BASE = "/admin/contests"
const KEY = ["contests"] as const

export const contestService = {
  list: (p: ContestListParams) =>
    apiClient.get<Paginated<ContestItem>>(BASE, {
      params: toParams({
        page: p.page,
        limit: p.limit,
        search: p.search,
        status: p.status,
        school_id: p.schoolId,
      }),
    }),
  get: (id: string) => apiClient.get<ApiEnvelope<ContestItem>>(`${BASE}/${id}`),
  create: (d: ContestPayload) =>
    apiClient.post<ApiEnvelope<ContestItem>>(BASE, d),
  update: (id: string, d: Partial<ContestPayload>) =>
    apiClient.patch<ApiEnvelope<ContestItem>>(`${BASE}/${id}`, d),
  remove: (id: string) => apiClient.delete<ApiEnvelope<null>>(`${BASE}/${id}`),
  schedule: (id: string) =>
    apiClient.post<ApiEnvelope<ContestItem>>(`${BASE}/${id}/schedule`),
  unschedule: (id: string) =>
    apiClient.post<ApiEnvelope<ContestItem>>(`${BASE}/${id}/unschedule`),
  cancel: (id: string, reason: string) =>
    apiClient.post<
      ApiEnvelope<
        ContestItem & {
          refund_summary: { participants: number; coins_refunded: number }
        }
      >
    >(`${BASE}/${id}/cancel`, { reason }),
  settle: (id: string) =>
    apiClient.post<
      ApiEnvelope<
        ContestItem & {
          settlement: {
            ranked_players: number
            winners: number
            coins_paid: number
          }
        }
      >
    >(`${BASE}/${id}/settle`),
  participants: (
    id: string,
    p: { page: number; limit: number; search?: string }
  ) =>
    apiClient.get<Paginated<ContestPlayer>>(`${BASE}/${id}/participants`, {
      params: toParams(p),
    }),
  leaderboard: (id: string) =>
    apiClient.get<ApiEnvelope<ContestPlayer[]>>(`${BASE}/${id}/leaderboard`),
  exportCsv: (id: string) =>
    apiClient.download(`${BASE}/${id}/export`, {
      fallbackName: "contest-results.csv",
    }),
}

export function useContestsQuery(p: ContestListParams) {
  return useQuery({
    queryKey: [...KEY, "list", p],
    queryFn: () => contestService.list(p),
    placeholderData: keepPreviousData,
  })
}

/** Polls while LIVE so the page follows the clock (the server advances status lazily too). */
export function useContestQuery(id: string) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: () => contestService.get(id),
    refetchInterval: (q) =>
      ["SCHEDULED", "LIVE"].includes(q.state.data?.data.status ?? "")
        ? 30_000
        : false,
  })
}

export function useContestLeaderboardQuery(id: string, live: boolean) {
  return useQuery({
    queryKey: [...KEY, id, "leaderboard"],
    queryFn: () => contestService.leaderboard(id),
    refetchInterval: live ? 15_000 : false,
  })
}

export function useContestParticipantsQuery(
  id: string,
  p: { page: number; limit: number; search?: string }
) {
  return useQuery({
    queryKey: [...KEY, id, "participants", p],
    queryFn: () => contestService.participants(id, p),
    placeholderData: keepPreviousData,
  })
}

const invalidate = (qc: ReturnType<typeof useQueryClient>) =>
  qc.invalidateQueries({ queryKey: KEY })

export function useSaveContestMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id?: string; data: ContestPayload }) =>
      id ? contestService.update(id, data) : contestService.create(data),
    onSuccess: (_r, { id }) => {
      toast.success(id ? "Contest updated" : "Contest created as a draft")
      invalidate(qc)
    },
  })
}

type Action = "schedule" | "unschedule" | "settle" | "delete"
const ACTION_TOAST: Record<Action, string> = {
  schedule: "Contest scheduled — it goes live automatically at the start time",
  unschedule: "Contest moved back to draft",
  settle: "Contest settled — prizes paid",
  delete: "Contest deleted",
}

export function useContestActionMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      action,
    }: {
      id: string
      action: Action
    }): Promise<ApiEnvelope<ContestItem | null>> =>
      action === "schedule"
        ? contestService.schedule(id)
        : action === "unschedule"
          ? contestService.unschedule(id)
          : action === "settle"
            ? contestService.settle(id)
            : contestService.remove(id),
    onSuccess: (_r, { action }) => {
      toast.success(ACTION_TOAST[action])
      invalidate(qc)
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useCancelContestMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      contestService.cancel(id, reason),
    onSuccess: (res) => {
      const s = res.data.refund_summary
      toast.success(
        s.coins_refunded
          ? `Contest cancelled — ${s.coins_refunded} coins refunded`
          : "Contest cancelled"
      )
      invalidate(qc)
    },
  })
}

export function useExportContestMutation() {
  return useMutation({
    mutationFn: (id: string) => contestService.exportCsv(id),
    onSuccess: (f) => toast.success(`Downloaded ${f}`),
    onError: (e: Error) => toast.error(e.message),
  })
}

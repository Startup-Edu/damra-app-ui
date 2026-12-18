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
  BattleDetail,
  BattleListItem,
  BattleListParams,
  BattleStats,
} from "../_types/battle.types"

const BASE = "/admin/battles"
const KEY = ["battles"] as const

export const battleService = {
  list: (p: BattleListParams) =>
    apiClient.get<Paginated<BattleListItem>>(BASE, {
      params: toParams({
        page: p.page,
        limit: p.limit,
        search: p.search,
        status: p.status,
        mode: p.mode,
        from: p.from,
        to: p.to,
        stale_minutes: p.staleMinutes,
      }),
    }),
  get: (id: string) =>
    apiClient.get<ApiEnvelope<BattleDetail>>(`${BASE}/${id}`),
  stats: (days: number) =>
    apiClient.get<ApiEnvelope<BattleStats>>(`${BASE}/stats`, {
      params: toParams({ days }),
    }),
  cancel: (id: string, reason: string) =>
    apiClient.post<
      ApiEnvelope<
        BattleDetail & {
          refund_summary: { participants: number; coins_refunded: number }
        }
      >
    >(`${BASE}/${id}/cancel`, { reason }),
}

export function useBattlesQuery(params: BattleListParams) {
  return useQuery({
    queryKey: [...KEY, "list", params],
    queryFn: () => battleService.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useBattleQuery(id: string) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: () => battleService.get(id),
  })
}

export function useBattleStatsQuery(days: number, enabled = true) {
  return useQuery({
    queryKey: [...KEY, "stats", days],
    queryFn: () => battleService.stats(days),
    enabled,
    staleTime: 60 * 1000,
  })
}

export function useCancelBattleMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      battleService.cancel(id, reason),
    onSuccess: (res) => {
      const s = res.data.refund_summary
      toast.success(
        s.coins_refunded > 0
          ? `Battle cancelled — ${s.coins_refunded} coins refunded to ${s.participants} player(s)`
          : "Battle cancelled"
      )
      qc.invalidateQueries({ queryKey: KEY })
    },
  })
}

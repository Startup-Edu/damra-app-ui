import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"
import { apiClient } from "@/api/client"
import { toParams, type ApiEnvelope, type Paginated } from "@/api/types"

// ---------- Reward settings ----------
export interface RewardSettings {
  daily_reward_schedule: number[]
  welcome_bonus_coins: number
  exam_completion_coins: number
  journey_level_coins: number
}

export interface RewardSettingsResponse {
  value: RewardSettings
  defaults: RewardSettings
  is_default: boolean
  updated_at: string | null
  updated_by: { id: string; name: string | null } | null
}

const SETTINGS_KEY = ["settings", "rewards"] as const

export function useRewardSettingsQuery() {
  return useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: () =>
      apiClient.get<ApiEnvelope<RewardSettingsResponse>>(
        "/admin/settings/rewards"
      ),
  })
}

export function useSaveRewardSettingsMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (v: RewardSettings) =>
      apiClient.put<ApiEnvelope<RewardSettingsResponse>>(
        "/admin/settings/rewards",
        v
      ),
    onSuccess: (res) => {
      qc.setQueryData(SETTINGS_KEY, res)
      toast.success(
        "Reward settings saved — the app uses them within 30 seconds"
      )
    },
  })
}

// ---------- API tokens ----------
export interface ApiTokenItem {
  id: string
  name: string
  default_data: boolean
  expired_date: string | null
  updated_at: string
  user: { id: string; name: string; email: string } | null
}

export interface IssuedToken {
  id: string
  name: string
  token: string
  expired_date: string | null
}

const TOKENS_KEY = ["api-tokens"] as const
const TOKEN_BASE = "/admin/api-token"

export function useApiTokensQuery(p: {
  page: number
  limit: number
  search?: string
}) {
  return useQuery({
    queryKey: [...TOKENS_KEY, p],
    queryFn: () =>
      apiClient.get<Paginated<ApiTokenItem>>(TOKEN_BASE, {
        params: toParams(p),
      }),
    placeholderData: keepPreviousData,
  })
}

export function useCreateApiTokenMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (d: { name: string; expired_date?: string }) =>
      apiClient.post<ApiEnvelope<IssuedToken>>(TOKEN_BASE, d),
    onSuccess: () => qc.invalidateQueries({ queryKey: TOKENS_KEY }),
  })
}

export function useRotateApiTokenMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.patch<ApiEnvelope<IssuedToken>>(`${TOKEN_BASE}/${id}/rotate`),
    onSuccess: () => qc.invalidateQueries({ queryKey: TOKENS_KEY }),
    onError: (e: Error) => toast.error(e.message),
  })
}

export function useDeleteApiTokenMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) =>
      apiClient.delete<ApiEnvelope<null>>(`${TOKEN_BASE}/${id}`),
    onSuccess: () => {
      toast.success("API token revoked")
      qc.invalidateQueries({ queryKey: TOKENS_KEY })
    },
    onError: (e: Error) => toast.error(e.message),
  })
}

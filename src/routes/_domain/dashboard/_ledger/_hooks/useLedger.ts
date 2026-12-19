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
  AdjustPayload,
  CoinTransaction,
  LedgerSummary,
  ReconciliationRow,
  TransactionListParams,
  UserWallet,
} from "../_types/ledger.types"

const BASE = "/admin/wallets"
const KEY = ["wallets"] as const

export const ledgerService = {
  transactions: (p: TransactionListParams) =>
    apiClient.get<Paginated<CoinTransaction>>(`${BASE}/transactions`, {
      params: toParams({
        page: p.page,
        limit: p.limit,
        user_id: p.userId,
        type: p.type,
        direction: p.direction,
        search: p.search,
        from: p.from,
        to: p.to,
      }),
    }),
  summary: (days: number) =>
    apiClient.get<ApiEnvelope<LedgerSummary>>(`${BASE}/summary`, {
      params: toParams({ days }),
    }),
  reconciliation: (page: number, limit: number) =>
    apiClient.get<Paginated<ReconciliationRow>>(`${BASE}/reconciliation`, {
      params: toParams({ page, limit }),
    }),
  userWallet: (userId: string) =>
    apiClient.get<ApiEnvelope<UserWallet>>(`${BASE}/users/${userId}`),
  adjust: (userId: string, d: AdjustPayload) =>
    apiClient.post<
      ApiEnvelope<{
        applied: boolean
        balance: number
        transaction_id: string | null
      }>
    >(`${BASE}/users/${userId}/adjust`, d),
}

export function useTransactionsQuery(p: TransactionListParams) {
  return useQuery({
    queryKey: [...KEY, "tx", p],
    queryFn: () => ledgerService.transactions(p),
    placeholderData: keepPreviousData,
  })
}

export function useLedgerSummaryQuery(days: number) {
  return useQuery({
    queryKey: [...KEY, "summary", days],
    queryFn: () => ledgerService.summary(days),
  })
}

export function useReconciliationQuery(
  page: number,
  limit: number,
  enabled = true
) {
  return useQuery({
    queryKey: [...KEY, "reconciliation", page, limit],
    queryFn: () => ledgerService.reconciliation(page, limit),
    enabled,
    placeholderData: keepPreviousData,
  })
}

export function useUserWalletQuery(userId: string | null, enabled = true) {
  return useQuery({
    queryKey: [...KEY, "user", userId],
    queryFn: () => ledgerService.userWallet(userId!),
    enabled: enabled && !!userId,
  })
}

export function useAdjustWalletMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: AdjustPayload }) =>
      ledgerService.adjust(userId, data),
    onSuccess: (res) => {
      toast.success(
        res.data.applied
          ? `Wallet adjusted — new balance ${res.data.balance.toLocaleString()} coins`
          : "That adjustment was already applied"
      )
      qc.invalidateQueries({ queryKey: KEY })
    },
  })
}

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { apiClient } from "@/api/client"
import { toParams, type ApiEnvelope, type Paginated } from "@/api/types"

const BASE = "/admin/audit-logs"
const KEY = ["audit-logs"] as const

export interface AuditLogItem {
  id: string
  operation: string
  table_name: string
  row_id: string
  method: string | null
  path: string | null
  ip_address: string | null
  actor: { id: string; name: string | null; email: string | null } | null
  has_old_value: boolean
  has_new_value: boolean
  created_at: string
}

export interface AuditLogDetail extends AuditLogItem {
  user_agent: string | null
  old_value: unknown
  new_value: unknown
}

export interface AuditLogListParams {
  page: number
  limit: number
  search?: string
  tableName?: string
  operation?: string
  userId?: string
  rowId?: string
  from?: string
  to?: string
}

export const auditLogService = {
  list: (p: AuditLogListParams) =>
    apiClient.get<Paginated<AuditLogItem>>(BASE, {
      params: toParams({
        page: p.page,
        limit: p.limit,
        search: p.search,
        table_name: p.tableName,
        operation: p.operation,
        user_id: p.userId,
        row_id: p.rowId,
        from: p.from,
        to: p.to,
      }),
    }),
  get: (id: string) =>
    apiClient.get<ApiEnvelope<AuditLogDetail>>(`${BASE}/${id}`),
  facets: () =>
    apiClient.get<ApiEnvelope<{ tables: string[]; operations: string[] }>>(
      `${BASE}/facets`
    ),
}

export function useAuditLogsQuery(p: AuditLogListParams) {
  return useQuery({
    queryKey: [...KEY, "list", p],
    queryFn: () => auditLogService.list(p),
    placeholderData: keepPreviousData,
  })
}

export function useAuditLogQuery(id: string | null, enabled = true) {
  return useQuery({
    queryKey: [...KEY, id],
    queryFn: () => auditLogService.get(id!),
    enabled: enabled && !!id,
    staleTime: Infinity,
  })
}

export function useAuditFacetsQuery(enabled = true) {
  return useQuery({
    queryKey: [...KEY, "facets"],
    queryFn: auditLogService.facets,
    enabled,
    staleTime: 60_000,
  })
}

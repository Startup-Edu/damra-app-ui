import { apiClient } from "@/api/client"
import { toParams, type ApiEnvelope, type Paginated } from "@/api/types"
import type {
  SchoolItem,
  SchoolListParams,
  SchoolOption,
  SchoolPayload,
} from "../_types/school.types"

export const schoolService = {
  list: ({ page, limit, search, province, isActive }: SchoolListParams) =>
    apiClient.get<Paginated<SchoolItem>>("/admin/schools", {
      params: toParams({ page, limit, search, province, is_active: isActive }),
    }),

  get: (id: string) =>
    apiClient.get<ApiEnvelope<SchoolItem>>(`/admin/schools/${id}`),

  create: (data: SchoolPayload) =>
    apiClient.post<ApiEnvelope<SchoolItem>>("/admin/schools", data),

  update: (id: string, data: Partial<SchoolPayload>) =>
    apiClient.patch<ApiEnvelope<SchoolItem>>(`/admin/schools/${id}`, data),

  remove: (id: string) =>
    apiClient.delete<ApiEnvelope<null>>(`/admin/schools/${id}`),

  /** Active schools for pickers (public endpoint; also used by the sign-up form). */
  lookup: (search = "", limit = 20) =>
    apiClient.get<ApiEnvelope<SchoolOption[]>>("/auth/schools", {
      params: toParams({ search, limit }),
    }),
}

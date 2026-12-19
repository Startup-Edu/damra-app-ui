import { apiClient } from "@/api/client"
import { toParams, type ApiEnvelope, type Paginated } from "@/api/types"
import type {
  TeacherApplication,
  TeacherApplicationListParams,
  TeacherApplicationStats,
} from "../_types/teacherApplication.types"

const BASE = "/admin/teacher-applications"

export const teacherApplicationService = {
  list: ({
    page,
    limit,
    status,
    search,
    schoolId,
  }: TeacherApplicationListParams) =>
    apiClient.get<Paginated<TeacherApplication>>(BASE, {
      params: toParams({ page, limit, status, search, school_id: schoolId }),
    }),
  stats: () =>
    apiClient.get<ApiEnvelope<TeacherApplicationStats>>(`${BASE}/stats`),
  approve: (id: string) =>
    apiClient.post<ApiEnvelope<TeacherApplication>>(`${BASE}/${id}/approve`),
  reject: (id: string, reason: string) =>
    apiClient.post<ApiEnvelope<TeacherApplication>>(`${BASE}/${id}/reject`, {
      reason,
    }),
}

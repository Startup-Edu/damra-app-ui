import { apiClient } from "@/api/client"
import { toParams, type ApiEnvelope, type Paginated } from "@/api/types"
import type {
  ExamDetail,
  ExamItem,
  ExamListParams,
  ExamPayload,
  ExamRegistrationItem,
  ExamResultDetail,
  ExamResultItem,
  ExamStats,
  RegistrationStatus,
} from "../_types/exam.types"

const BASE = "/admin/exams"

export const examService = {
  list: ({ page, limit, search, status, schoolId, from, to }: ExamListParams) =>
    apiClient.get<Paginated<ExamItem>>(BASE, {
      params: toParams({
        page,
        limit,
        search,
        status,
        school_id: schoolId,
        from,
        to,
        sort_by: "start_time",
        sort_order: "DESC",
      }),
    }),
  get: (id: string) => apiClient.get<ApiEnvelope<ExamDetail>>(`${BASE}/${id}`),
  create: (data: ExamPayload) =>
    apiClient.post<ApiEnvelope<ExamItem>>(BASE, data),
  update: (id: string, data: Partial<ExamPayload>) =>
    apiClient.patch<ApiEnvelope<ExamItem>>(`${BASE}/${id}`, data),
  remove: (id: string) => apiClient.delete<ApiEnvelope<null>>(`${BASE}/${id}`),

  registrations: (
    id: string,
    p: {
      page: number
      limit: number
      status?: RegistrationStatus
      search?: string
    }
  ) =>
    apiClient.get<Paginated<ExamRegistrationItem>>(
      `${BASE}/${id}/registrations`,
      {
        params: toParams({
          page: p.page,
          limit: p.limit,
          status: p.status,
          search: p.search,
        }),
      }
    ),
  results: (id: string, p: { page: number; limit: number }) =>
    apiClient.get<Paginated<ExamResultItem>>(`${BASE}/${id}/results`, {
      params: toParams(p),
    }),
  resultDetail: (id: string, registrationId: string) =>
    apiClient.get<ApiEnvelope<ExamResultDetail>>(
      `${BASE}/${id}/results/${registrationId}`
    ),
  stats: (id: string) =>
    apiClient.get<ApiEnvelope<ExamStats>>(`${BASE}/${id}/stats`),
  publish: (id: string) =>
    apiClient.post<ApiEnvelope<ExamItem>>(`${BASE}/${id}/publish-results`),
  unpublish: (id: string) =>
    apiClient.post<ApiEnvelope<ExamItem>>(`${BASE}/${id}/unpublish-results`),
  exportCsv: (id: string) =>
    apiClient.download(`${BASE}/${id}/results/export`, {
      fallbackName: "exam-results.csv",
    }),
}

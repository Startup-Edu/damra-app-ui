import { apiClient } from "@/api/client"
import type { ApiEnvelope } from "@/api/types"
import type {
  ListQuestionsResponse,
  QuestionItem,
  CreateQuestionDTO,
  UpdateQuestionDTO,
  BulkImportQuestionsDTO,
  BulkImportQuestionsResponse,
} from "../_types/question.types"

export const superAdminQuestionService = {
  listQuestions: async (
    page = 1,
    limit = 10,
    search = "",
    categoryId?: string,
    gradeId?: string,
    questionType?: string,
    difficulty?: string
  ) => {
    const params: Record<string, string> = {
      page: String(page),
      limit: String(limit),
      search,
    }
    if (categoryId) params.categoryId = categoryId
    if (gradeId) params.gradeId = gradeId
    if (questionType && questionType !== "all")
      params.questionType = questionType
    if (difficulty && difficulty !== "all") params.difficulty = difficulty

    return apiClient.get<ListQuestionsResponse>("/admin/questions", { params })
  },

  getQuestion: async (id: string) =>
    apiClient.get<ApiEnvelope<QuestionItem>>(`/admin/questions/${id}`),

  createQuestion: async (data: CreateQuestionDTO) => {
    return apiClient.post<{ success: boolean; message: string }>(
      "/admin/questions",
      data
    )
  },

  updateQuestion: async (id: string, data: UpdateQuestionDTO) => {
    return apiClient.patch<{ success: boolean; message: string }>(
      `/admin/questions/${id}`,
      data
    )
  },

  deleteQuestion: async (id: string) => {
    return apiClient.delete<{ success: boolean; message: string }>(
      `/admin/questions/${id}`
    )
  },

  bulkImportQuestions: async (data: BulkImportQuestionsDTO) => {
    return apiClient.post<BulkImportQuestionsResponse>(
      "/admin/questions/import",
      data
    )
  },
}

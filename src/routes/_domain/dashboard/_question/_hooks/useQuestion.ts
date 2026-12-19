import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query"
import { superAdminQuestionService } from "../_services/question.service"
import type {
  CreateQuestionDTO,
  UpdateQuestionDTO,
  BulkImportQuestionsDTO,
} from "../_types/question.types"
import { toast } from "sonner"

export function useQuestionsQuery(
  page: number,
  limit: number,
  search: string,
  categoryId?: string,
  gradeId?: string,
  questionType?: string,
  difficulty?: string
) {
  return useQuery({
    queryKey: [
      "questions",
      page,
      limit,
      search,
      categoryId,
      gradeId,
      questionType,
      difficulty,
    ],
    queryFn: () =>
      superAdminQuestionService.listQuestions(
        page,
        limit,
        search,
        categoryId,
        gradeId,
        questionType,
        difficulty
      ),
    placeholderData: keepPreviousData,
  })
}

/** One question with its answers; null = nothing to load. */
export function useQuestionQuery(id: string | null) {
  return useQuery({
    queryKey: ["questions", "detail", id],
    queryFn: () => superAdminQuestionService.getQuestion(id!),
    enabled: !!id,
  })
}

export function useCreateQuestionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateQuestionDTO) =>
      superAdminQuestionService.createQuestion(data),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Question added")
        queryClient.invalidateQueries({ queryKey: ["questions"] })
      }
    },
  })
}

export function useUpdateQuestionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateQuestionDTO }) =>
      superAdminQuestionService.updateQuestion(id, data),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Question saved")
        queryClient.invalidateQueries({ queryKey: ["questions"] })
      }
    },
  })
}

export function useDeleteQuestionMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => superAdminQuestionService.deleteQuestion(id),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Question deleted")
        queryClient.invalidateQueries({ queryKey: ["questions"] })
      }
    },
    onError: (error: Error) => {
      toast.error(error?.message || "Failed to delete question")
    },
  })
}

export function useImportQuestionsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: BulkImportQuestionsDTO) =>
      superAdminQuestionService.bulkImportQuestions(data),
    onSuccess: (res) => {
      if (res.success) {
        queryClient.invalidateQueries({ queryKey: ["questions"] })
      }
    },
  })
}

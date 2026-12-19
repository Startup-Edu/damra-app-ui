import type { CategoryItem } from "../../_category/_types/category.types"
import type { GradeItem } from "../../_grade/_types/grade.types"

export type QuestionTypeEnum =
  | "MCQ"
  | "MULTI_SELECT"
  | "MATCHING"
  | "TRUE_FALSE"
  | "FILL_BLANK"
  | "ORDER"
export type DifficultyEnum = "EASY" | "MEDIUM" | "HARD"

/**
 * Per-type JSON shapes (mirror damra-app-api/src/modules/admin/questions/questions.schema.ts).
 * Dashboard responses are snake_case all the way down.
 */
export interface QuestionTextItem {
  id: string
  text_en?: string
  text_kh?: string
  /** Starter questions have one text for both languages. */
  text?: string
}

export interface QuestionBlank {
  id: string
  is_case_sensitive?: boolean
  accepted_answers?: string[]
}

export interface QuestionPair {
  left_id: string
  right_id: string
}

export interface QuestionContent {
  options?: QuestionTextItem[] // MCQ, MULTI_SELECT
  blanks_count?: number // FILL_BLANK
  left_side?: QuestionTextItem[] // MATCHING
  right_side?: QuestionTextItem[] // MATCHING
  left_items?: QuestionTextItem[] // MATCHING, starter questions
  right_items?: QuestionTextItem[] // MATCHING, starter questions
  items?: QuestionTextItem[] // ORDER
}

export interface QuestionValidation {
  correct_option_id?: string // MCQ
  correct_option_ids?: string[] // MULTI_SELECT
  correct_answer?: boolean // TRUE_FALSE
  correct_blanks?: QuestionBlank[] // FILL_BLANK
  correct_pairs?: QuestionPair[] // MATCHING
  correct_order?: string[] // ORDER
}

export interface QuestionItem {
  id: string
  category_id: string
  grade_id: string | null
  question_type: QuestionTypeEnum
  difficulty_level: DifficultyEnum
  scenario_en: string | null
  scenario_kh: string | null
  question_text_en: string
  question_text_kh: string
  explanation_en: string | null
  explanation_kh: string | null
  image_url: string | null
  content: QuestionContent | null
  validation: QuestionValidation | null
  xp_value: number
  time_limit_seconds: number | null
  content_hash: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  is_deleted: boolean
  category?: CategoryItem
  grade?: GradeItem
}

export interface ListQuestionsResponse {
  success: boolean
  status_code: number
  message: string
  message_kh: string
  data: QuestionItem[]
  page_number: number
  page_size: number
  total_elements: number
  total_pages: number
  first: boolean
  last: boolean
  empty: boolean
}

export interface CreateQuestionDTO {
  categoryId: string
  gradeId?: string | null
  questionType: QuestionTypeEnum
  difficulty?: DifficultyEnum
  scenarioEn?: string | null
  scenarioKh?: string | null
  questionTextEn: string
  questionTextKh: string
  explanationEn?: string | null
  explanationKh?: string | null
  imageUrl?: string | null
  content: QuestionContent
  validation: QuestionValidation
  xpValue?: number
  timeLimitSeconds?: number | null
  isActive?: boolean
}

export interface UpdateQuestionDTO {
  categoryId?: string
  gradeId?: string | null
  questionType?: QuestionTypeEnum
  difficulty?: DifficultyEnum
  scenarioEn?: string | null
  scenarioKh?: string | null
  questionTextEn?: string
  questionTextKh?: string
  explanationEn?: string | null
  explanationKh?: string | null
  imageUrl?: string | null
  content?: QuestionContent
  validation?: QuestionValidation
  xpValue?: number
  timeLimitSeconds?: number | null
  isActive?: boolean
}

export interface BulkImportQuestionsDTO {
  questions: CreateQuestionDTO[]
}

export interface BulkImportQuestionsResponse {
  success: boolean
  message: string
  data: QuestionItem[]
}

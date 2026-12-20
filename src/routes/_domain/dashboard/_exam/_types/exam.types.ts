import type { QuestionItem } from "../../_question/_types/question.types"

export type ExamStatus =
  | "UPCOMING"
  | "REGISTRATION_OPEN"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
export type RegistrationStatus = "REGISTERED" | "IN_PROGRESS" | "COMPLETED"

export const EXAM_STATUSES: ExamStatus[] = [
  "UPCOMING",
  "REGISTRATION_OPEN",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
]

export const EXAM_STATUS_LABEL: Record<ExamStatus, string> = {
  UPCOMING: "Upcoming",
  REGISTRATION_OPEN: "Registration open",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
}

export interface ExamItem {
  id: string
  title: string
  description: string | null
  category_id: string | null
  grade_id: string | null
  school_id: string | null
  school: { id: string; name_en: string; name_kh: string } | null
  status: ExamStatus
  start_time: string
  registration_deadline: string | null
  time_limit_minutes: number
  questions_count: number
  max_participants: number | null
  prize_description: string | null
  requires_identity_verification: boolean
  exam_code: string | null
  thumbnail_url: string | null
  results_published: boolean
  results_published_at: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  registration_count: number
  completed_count: number
}

/** One exam, as its own page and the edit dialog load it. */
export interface ExamDetail extends ExamItem {
  /** The exam has started: its questions can't change any more. */
  questions_frozen: boolean
  /** Chosen by the teacher, in order. Empty = random. */
  questions: Pick<
    QuestionItem,
    "id" | "question_type" | "question_text_en" | "question_text_kh"
  >[]
}

/** Request body (the API normalizes camelCase like snake_case). */
export interface ExamPayload {
  title: string
  description: string | null
  categoryId: string | null
  gradeId: string | null
  schoolId?: string | null
  status: ExamStatus
  startTime: string
  registrationDeadline: string | null
  timeLimitMinutes: number
  questionsCount: number
  /** In order; null = random. Left out once the exam has started. */
  questionIds?: string[] | null
  maxParticipants: number | null
  prizeDescription: string | null
  requiresIdentityVerification: boolean
  thumbnailUrl: string | null
}

export interface ExamListParams {
  page: number
  limit: number
  search?: string
  status?: ExamStatus
  schoolId?: string
  from?: string
  to?: string
}

export interface ExamRegistrationItem {
  id: string
  user_id: string
  user: { id: string; name: string | null; email: string | null }
  full_name: string | null
  school_name: string | null
  identity_verified: boolean
  status: RegistrationStatus
  answered_count: number
  score: number | null
  started_at: string | null
  finished_at: string | null
  registered_at: string
}

export interface ExamResultItem {
  registration_id: string
  user_id: string
  name: string | null
  email: string | null
  school_name: string | null
  rank: number
  score: number
  total_questions: number
  accuracy: number | null
  time_taken_ms: number | null
  finished_at: string | null
}

export interface ExamResultQuestion {
  index: number
  question_id: string
  question_type: string
  question_text_en: string | null
  question_text_kh: string | null
  content: Record<string, unknown> | null
  correct_answer: Record<string, unknown> | null
  answered: boolean
  is_correct: boolean | null
  answer: Record<string, unknown> | null
  answered_at: string | null
}

export interface ExamResultDetail {
  registration_id: string
  user: { id: string; name: string | null; email: string | null }
  school_name: string | null
  status: RegistrationStatus
  score: number | null
  rank: number | null
  total_questions: number
  time_taken_ms: number | null
  started_at: string | null
  finished_at: string | null
  questions: ExamResultQuestion[]
}

export interface ExamStats {
  registrations: number
  by_status: { registered: number; in_progress: number; completed: number }
  identity_verified: number
  completion_rate: number | null
  total_questions: number
  average_score: number | null
  median_score: number | null
  highest_score: number | null
  average_time_ms: number | null
  questions: Array<{
    index: number
    question_id: string
    question_text_en: string | null
    answered: number
    correct: number
    correct_rate: number | null
  }>
}

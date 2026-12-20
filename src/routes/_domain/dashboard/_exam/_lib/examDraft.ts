import { fromLocalInput, toLocalInput } from "@/lib/datetime"
import { numberError } from "@/lib/validation"
import type { FormErrors } from "@/hooks/use-form-draft"
import type { ExamDetail, ExamPayload, ExamStatus } from "../_types/exam.types"

export const EXAM_TITLE_MAX = 200
export const EXAM_MINUTES_MIN = 1
export const EXAM_MINUTES_MAX = 600
export const EXAM_QUESTIONS_MIN = 1
export const EXAM_QUESTIONS_MAX = 200

export interface ExamDraft {
  title: string
  description: string
  categoryId: string
  gradeId: string
  schoolId: string
  status: ExamStatus
  startTime: string
  registrationDeadline: string
  timeLimitMinutes: string
  questionsCount: string
  /** Chosen questions in order; empty = random. */
  questions: ExamDetail["questions"]
  maxParticipants: string
  prizeDescription: string
  requiresIdentityVerification: boolean
  thumbnailUrl: string
}

export const toExamDraft = (exam: ExamDetail | null): ExamDraft => ({
  title: exam?.title ?? "",
  description: exam?.description ?? "",
  categoryId: exam?.category_id ?? "",
  gradeId: exam?.grade_id ?? "",
  schoolId: exam?.school_id ?? "",
  status: exam?.status ?? "UPCOMING",
  startTime: toLocalInput(exam?.start_time),
  registrationDeadline: toLocalInput(exam?.registration_deadline),
  timeLimitMinutes: String(exam?.time_limit_minutes ?? 60),
  questionsCount: String(exam?.questions_count ?? 10),
  questions: exam?.questions ?? [],
  maxParticipants: exam?.max_participants ? String(exam.max_participants) : "",
  prizeDescription: exam?.prize_description ?? "",
  requiresIdentityVerification: exam?.requires_identity_verification ?? false,
  thumbnailUrl: exam?.thumbnail_url ?? "",
})

export const validateExamDraft = (draft: ExamDraft): FormErrors<ExamDraft> => {
  const title = draft.title.trim()
  const startTime = fromLocalInput(draft.startTime)
  const deadline = fromLocalInput(draft.registrationDeadline)

  return {
    title: !title
      ? "Enter a title."
      : title.length > EXAM_TITLE_MAX
        ? `Use ${EXAM_TITLE_MAX} characters or fewer.`
        : undefined,
    startTime: startTime ? undefined : "Choose a start time.",
    registrationDeadline:
      deadline && startTime && deadline > startTime
        ? "Set the deadline on or before the start time."
        : undefined,
    timeLimitMinutes: numberError(
      draft.timeLimitMinutes,
      EXAM_MINUTES_MIN,
      EXAM_MINUTES_MAX
    ),
    // With chosen questions, the API counts them itself.
    questionsCount: draft.questions.length
      ? undefined
      : numberError(
          draft.questionsCount,
          EXAM_QUESTIONS_MIN,
          EXAM_QUESTIONS_MAX
        ),
    questions:
      draft.questions.length > EXAM_QUESTIONS_MAX
        ? `Choose ${EXAM_QUESTIONS_MAX} questions or fewer.`
        : undefined,
    maxParticipants: draft.maxParticipants.trim()
      ? numberError(draft.maxParticipants, 1)
      : undefined,
  }
}

export const toExamPayload = (
  draft: ExamDraft,
  isAdmin: boolean,
  questionsFrozen = false
): ExamPayload => ({
  title: draft.title.trim(),
  description: draft.description.trim() || null,
  categoryId: draft.categoryId || null,
  gradeId: draft.gradeId || null,
  ...(isAdmin ? { schoolId: draft.schoolId || null } : {}),
  status: draft.status,
  startTime: fromLocalInput(draft.startTime)!,
  registrationDeadline: fromLocalInput(draft.registrationDeadline),
  timeLimitMinutes: Number(draft.timeLimitMinutes),
  questionsCount: draft.questions.length || Number(draft.questionsCount),
  ...(questionsFrozen
    ? {}
    : {
        questionIds: draft.questions.length
          ? draft.questions.map((q) => q.id)
          : null,
      }),
  maxParticipants: draft.maxParticipants.trim()
    ? Number(draft.maxParticipants)
    : null,
  prizeDescription: draft.prizeDescription.trim() || null,
  requiresIdentityVerification: draft.requiresIdentityVerification,
  thumbnailUrl: draft.thumbnailUrl || null,
})

import type { DifficultyEnum, QuestionTypeEnum } from "../_types/question.types"

export const QUESTION_TYPES: Record<QuestionTypeEnum, string> = {
  MCQ: "One answer",
  MULTI_SELECT: "Several answers",
  TRUE_FALSE: "True or false",
  FILL_BLANK: "Fill in the blanks",
  MATCHING: "Matching",
  ORDER: "Put in order",
}

export const DIFFICULTIES: Record<DifficultyEnum, string> = {
  EASY: "Easy",
  MEDIUM: "Medium",
  HARD: "Hard",
}

/** A, B, C … Z, 27, 28 … */
export const letter = (index: number) =>
  index < 26 ? String.fromCharCode(65 + index) : String(index + 1)

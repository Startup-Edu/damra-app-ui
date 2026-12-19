import { plainText } from "@/lib/rich-text"
import type {
  QuestionContent,
  QuestionItem,
  QuestionTextItem,
  QuestionTypeEnum,
  QuestionValidation,
} from "../_types/question.types"

export interface AnswerItem {
  id: string
  en: string
  kh: string
}

export interface Blank {
  id: string
  /** One accepted answer per line. */
  accepted: string
  isCaseSensitive: boolean
}

/** Answers of every type at once, so switching type and back loses nothing. */
export interface Answers {
  options: AnswerItem[]
  /** MCQ uses the first one. */
  correctIds: string[]
  isTrue: boolean
  blanks: Blank[]
  left: AnswerItem[]
  right: AnswerItem[]
  /** Left id → right id. */
  matches: Record<string, string>
  /** In the correct order. */
  order: AnswerItem[]
}

/** Not based on the count: an id must stay free after its item is removed. */
export const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10)}`

const empty = (id: string): AnswerItem => ({ id, en: "", kh: "" })
export const newItem = (prefix: string) => empty(newId(prefix))

const read = (items: QuestionTextItem[] | undefined): AnswerItem[] =>
  (items ?? []).map((i) => ({
    id: i.id,
    en: i.text_en || i.text || "",
    kh: i.text_kh || i.text || "",
  }))

const orElse = <T>(items: T[], fallback: T[]) =>
  items.length > 0 ? items : fallback

export function toAnswers(
  question: Pick<QuestionItem, "content" | "validation"> | null
): Answers {
  const content = question?.content ?? {}
  const validation = question?.validation ?? {}

  const left = read(content.left_side ?? content.left_items)
  const right = read(content.right_side ?? content.right_items)
  const place = (i: AnswerItem) => {
    const at = (validation.correct_order ?? []).indexOf(i.id)
    return at < 0 ? Infinity : at
  }

  return {
    options: orElse(read(content.options), [empty("opt-1"), empty("opt-2")]),
    correctIds:
      validation.correct_option_ids ??
      (validation.correct_option_id ? [validation.correct_option_id] : []),
    isTrue: validation.correct_answer ?? true,
    blanks: orElse(
      (validation.correct_blanks ?? []).map((b) => ({
        id: b.id,
        accepted: (b.accepted_answers ?? []).join("\n"),
        isCaseSensitive: b.is_case_sensitive ?? false,
      })),
      [{ id: "blank-1", accepted: "", isCaseSensitive: false }]
    ),
    left: orElse(left, [empty("left-1"), empty("left-2")]),
    right: orElse(right, [empty("right-1"), empty("right-2")]),
    matches: left.length
      ? Object.fromEntries(
          (validation.correct_pairs ?? []).map((p) => [p.left_id, p.right_id])
        )
      : { "left-1": "right-1", "left-2": "right-2" },
    order: orElse(
      read(content.items).sort((a, b) => place(a) - place(b) || 0),
      [empty("ord-1"), empty("ord-2")]
    ),
  }
}

export const isBlankText = (text: string) => !plainText(text)

const acceptedList = (blank: Blank) =>
  blank.accepted
    .split("\n")
    .map((a) => a.trim())
    .filter(Boolean)

/** The marked answers that still exist. */
const marked = (a: Answers) =>
  a.correctIds.filter((id) => a.options.some((o) => o.id === id))

/** What still has to be done before these answers can be saved. */
export function answersError(
  type: QuestionTypeEnum,
  a: Answers
): string | undefined {
  const missing = (items: AnswerItem[]) =>
    items.some((i) => isBlankText(i.en) || isBlankText(i.kh))
      ? "Write each one in English and Khmer."
      : undefined

  switch (type) {
    case "MCQ":
    case "MULTI_SELECT":
      if (a.options.length < 2) return "Add at least two answers."
      if (missing(a.options)) return missing(a.options)
      if (marked(a).length === 0)
        return type === "MCQ"
          ? "Mark the correct answer."
          : "Mark at least one correct answer."
      return
    case "TRUE_FALSE":
      return
    case "FILL_BLANK":
      return a.blanks.some((b) => acceptedList(b).length === 0)
        ? "Write at least one accepted answer for each blank."
        : undefined
    case "MATCHING":
      if (missing([...a.left, ...a.right]))
        return missing([...a.left, ...a.right])
      return a.left.some((l) => !a.right.some((r) => r.id === a.matches[l.id]))
        ? "Choose a match for each item on the left."
        : undefined
    case "ORDER":
      return a.order.length < 2 ? "Add at least two items." : missing(a.order)
  }
}

const write = (items: AnswerItem[]): QuestionTextItem[] =>
  items.map((i) => ({ id: i.id, text_en: i.en.trim(), text_kh: i.kh.trim() }))

/** The shape the API stores; call it after `answersError` finds nothing. */
export function fromAnswers(
  type: QuestionTypeEnum,
  a: Answers
): { content: QuestionContent; validation: QuestionValidation } {
  switch (type) {
    case "MCQ":
      return {
        content: { options: write(a.options) },
        validation: { correct_option_id: marked(a)[0] },
      }
    case "MULTI_SELECT":
      return {
        content: { options: write(a.options) },
        validation: { correct_option_ids: marked(a) },
      }
    case "TRUE_FALSE":
      return { content: {}, validation: { correct_answer: a.isTrue } }
    case "FILL_BLANK":
      return {
        content: { blanks_count: a.blanks.length },
        validation: {
          correct_blanks: a.blanks.map((b) => ({
            id: b.id,
            is_case_sensitive: b.isCaseSensitive,
            accepted_answers: acceptedList(b),
          })),
        },
      }
    case "MATCHING":
      return {
        content: { left_side: write(a.left), right_side: write(a.right) },
        validation: {
          correct_pairs: a.left.map((l) => ({
            left_id: l.id,
            right_id: a.matches[l.id],
          })),
        },
      }
    case "ORDER":
      return {
        content: { items: write(a.order) },
        validation: { correct_order: a.order.map((i) => i.id) },
      }
  }
}

import { describe, expect, it } from "vitest"

import type { QuestionItem, QuestionTypeEnum } from "../_types/question.types"
import { answersError, fromAnswers, toAnswers } from "./answers"

type Stored = Pick<QuestionItem, "content" | "validation">
const t = (id: string, text = id) => ({ id, text_en: text, text_kh: text })

const STORED: Record<QuestionTypeEnum, Stored> = {
  MCQ: {
    content: { options: [t("a", "x < 5"), t("b", "\\(\\frac{1}{2}\\)")] },
    validation: { correct_option_id: "b" },
  },
  MULTI_SELECT: {
    content: { options: [t("a"), t("b"), t("c")] },
    validation: { correct_option_ids: ["a", "c"] },
  },
  TRUE_FALSE: { content: {}, validation: { correct_answer: false } },
  FILL_BLANK: {
    content: { blanks_count: 1 },
    validation: {
      correct_blanks: [
        {
          id: "b1",
          is_case_sensitive: true,
          accepted_answers: ["1,000", "one thousand"],
        },
      ],
    },
  },
  MATCHING: {
    content: { left_side: [t("l1"), t("l2")], right_side: [t("r1"), t("r2")] },
    validation: {
      correct_pairs: [
        { left_id: "l1", right_id: "r2" },
        { left_id: "l2", right_id: "r2" },
      ],
    },
  },
  ORDER: {
    content: { items: [t("a"), t("b")] },
    validation: { correct_order: ["a", "b"] },
  },
}

describe("question answers", () => {
  it.each(Object.entries(STORED))("opens and saves %s unchanged", (key, q) => {
    const type = key as QuestionTypeEnum
    const answers = toAnswers(q)
    expect(answersError(type, answers)).toBeUndefined()
    expect(fromAnswers(type, answers)).toEqual(q)
  })

  it("shows order items in their right order, whatever order they are stored in", () => {
    const { order } = toAnswers({
      content: { items: [t("a"), t("b"), t("c")] },
      validation: { correct_order: ["c", "a", "b"] },
    })
    expect(order.map((i) => i.id)).toEqual(["c", "a", "b"])
  })

  it("opens starter questions with their answers filled in", () => {
    const answers = toAnswers({
      content: {
        left_items: [{ id: "l1", text: "Circle" }],
        right_items: [{ id: "r1", text: "πr²" }],
      },
      validation: { correct_pairs: [{ left_id: "l1", right_id: "r1" }] },
    })
    expect(answers.left).toEqual([{ id: "l1", en: "Circle", kh: "Circle" }])
    expect(answersError("MATCHING", answers)).toBeUndefined()
  })

  it("refuses answers students couldn't give", () => {
    const mcq = toAnswers(STORED.MCQ)
    const matching = toAnswers(STORED.MATCHING)
    expect(answersError("MCQ", { ...mcq, correctIds: ["gone"] })).toMatch(
      /Mark/
    )
    expect(
      answersError("MCQ", {
        ...mcq,
        options: [...mcq.options, { id: "c", en: "<p></p>", kh: "c" }],
      })
    ).toMatch(/English and Khmer/)
    expect(
      answersError("MATCHING", { ...matching, matches: { l1: "r1" } })
    ).toMatch(/match/)
    for (const type of ["MCQ", "FILL_BLANK", "MATCHING", "ORDER"] as const)
      expect(answersError(type, toAnswers(null))).toBeTruthy()
  })
})

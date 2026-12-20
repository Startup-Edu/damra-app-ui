import { describe, expect, it } from "vitest"
import { toExamDraft, toExamPayload, validateExamDraft } from "./examDraft"

const valid = () => ({
  ...toExamDraft(null),
  title: "Midterm exam",
  startTime: "2026-12-20T09:00",
})

describe("exam draft validation", () => {
  it("accepts a valid draft with unlimited participants", () => {
    expect(Object.values(validateExamDraft(valid())).every((e) => !e)).toBe(
      true
    )
  })

  it("enforces title, date order, numeric limits and max participants", () => {
    expect(validateExamDraft({ ...valid(), title: " " }).title).toBeTruthy()
    expect(
      validateExamDraft({ ...valid(), title: "a".repeat(201) }).title
    ).toBeTruthy()
    expect(
      validateExamDraft({ ...valid(), startTime: "" }).startTime
    ).toBeTruthy()
    expect(
      validateExamDraft({
        ...valid(),
        registrationDeadline: "2026-12-20T09:01",
      }).registrationDeadline
    ).toBeTruthy()
    expect(
      validateExamDraft({ ...valid(), timeLimitMinutes: "601" })
        .timeLimitMinutes
    ).toBeTruthy()
    expect(
      validateExamDraft({ ...valid(), questionsCount: "201" }).questionsCount
    ).toBeTruthy()
    expect(
      validateExamDraft({ ...valid(), maxParticipants: "0" }).maxParticipants
    ).toBeTruthy()
    expect(
      validateExamDraft({ ...valid(), maxParticipants: "1.5" }).maxParticipants
    ).toBeTruthy()
    expect(
      validateExamDraft({ ...valid(), maxParticipants: "50" }).maxParticipants
    ).toBeUndefined()
  })
})

describe("exam questions", () => {
  const questions = ["q2", "q1"].map((id) => ({
    id,
    question_type: "MCQ" as const,
    question_text_en: id,
    question_text_kh: id,
  }))

  it("sends chosen questions in order and counts them itself", () => {
    const draft = { ...valid(), questions, questionsCount: "" }
    expect(validateExamDraft(draft).questionsCount).toBeUndefined()
    expect(toExamPayload(draft, true)).toMatchObject({
      questionIds: ["q2", "q1"],
      questionsCount: 2,
    })
  })

  it("sends null for random questions, and nothing once the exam started", () => {
    expect(toExamPayload(valid(), true).questionIds).toBeNull()
    expect(toExamPayload(valid(), true, true)).not.toHaveProperty("questionIds")
  })
})

import { describe, expect, it } from "vitest"
import { toExamDraft, validateExamDraft } from "./examDraft"

const valid = () => ({
  ...toExamDraft(null),
  title: "Midterm exam",
  startTime: "2026-12-20T09:00",
})

describe("exam draft validation", () => {
  it("accepts a valid draft with unlimited participants", () => {
    expect(
      Object.values(validateExamDraft(valid())).every((e) => !e)
    ).toBe(true)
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

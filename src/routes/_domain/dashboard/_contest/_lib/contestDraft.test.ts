import { describe, expect, it } from "vitest"
import {
  nextPrizeKey,
  toContestDraft,
  validateContestDraft,
} from "./contestDraft"

const valid = () => ({
  ...toContestDraft(null),
  title: "Weekend cup",
  startDate: "2026-12-20T09:00",
  endDate: "2026-12-21T09:00",
})

describe("contest draft", () => {
  it("uses fixed prize keys so a new form never starts dirty", () => {
    expect(JSON.stringify(toContestDraft(null))).toBe(
      JSON.stringify(toContestDraft(null))
    )
    expect(nextPrizeKey(toContestDraft(null).prizes)).toBe(4)
  })

  it("enforces all API limits including max players and prizes", () => {
    expect(
      Object.values(validateContestDraft(valid())).every((e) => !e)
    ).toBe(true)

    expect(
      validateContestDraft({ ...valid(), title: "a".repeat(201) }).title
    ).toBeTruthy()
    expect(
      validateContestDraft({
        ...valid(),
        endDate: "2026-12-20T09:00",
      }).endDate
    ).toBeTruthy()
    expect(
      validateContestDraft({ ...valid(), questionsCount: "201" }).questionsCount
    ).toBeTruthy()
    expect(
      validateContestDraft({ ...valid(), timeLimitMinutes: "601" })
        .timeLimitMinutes
    ).toBeTruthy()
    expect(
      validateContestDraft({ ...valid(), entryFeeCoins: "1000001" })
        .entryFeeCoins
    ).toBeTruthy()
    expect(
      validateContestDraft({ ...valid(), maxParticipants: "1" }).maxParticipants
    ).toBeTruthy()
    expect(
      validateContestDraft({ ...valid(), maxParticipants: "100001" })
        .maxParticipants
    ).toBeTruthy()
    expect(
      validateContestDraft({ ...valid(), maxParticipants: "50" })
        .maxParticipants
    ).toBeUndefined()
    expect(
      validateContestDraft({
        ...valid(),
        prizes: [{ key: 1, coins: "0" }],
      }).prizes
    ).toBeTruthy()
    expect(
      validateContestDraft({
        ...valid(),
        prizes: [{ key: 1, coins: "10000001" }],
      }).prizes
    ).toBeTruthy()
    expect(
      validateContestDraft({
        ...valid(),
        prizes: Array.from({ length: 101 }, (_, i) => ({
          key: i + 1,
          coins: "10",
        })),
      }).prizes
    ).toBeTruthy()
  })
})

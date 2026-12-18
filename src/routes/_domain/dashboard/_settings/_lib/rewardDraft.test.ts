import { describe, expect, it } from "vitest"
import { parseDraft, toDraft } from "./rewardDraft"

const base = {
  daily_reward_schedule: [10, 20, 30, 40, 50, 70, 100],
  welcome_bonus_coins: 100,
  exam_completion_coins: 20,
  journey_level_coins: 50,
}

describe("reward draft", () => {
  it("round-trips server values", () => {
    expect(parseDraft(toDraft(base))).toEqual({ value: base })
  })

  it("accepts 0 (reward off) and rejects blanks, decimals and huge values with the field name", () => {
    expect(parseDraft({ ...toDraft(base), exam: "0" })).toEqual({
      value: { ...base, exam_completion_coins: 0 },
    })
    const blankDay = toDraft(base)
    blankDay.schedule[2] = ""
    expect(parseDraft(blankDay)).toEqual({
      error: expect.stringContaining("Day 3"),
    })
    expect(parseDraft({ ...toDraft(base), welcome: "1.5" })).toEqual({
      error: expect.stringContaining("Welcome bonus"),
    })
    expect(parseDraft({ ...toDraft(base), journey: "100001" })).toEqual({
      error: expect.stringContaining("at most"),
    })
  })
})

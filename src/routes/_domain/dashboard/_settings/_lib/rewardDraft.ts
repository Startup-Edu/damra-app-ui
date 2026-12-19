import type { RewardSettings } from "../_hooks/useSettings"

export const MAX_REWARD_COINS = 100_000
export type Draft = {
  schedule: string[]
  welcome: string
  exam: string
  journey: string
}

export const toDraft = (v: RewardSettings): Draft => ({
  schedule: v.daily_reward_schedule.map(String),
  welcome: String(v.welcome_bonus_coins),
  exam: String(v.exam_completion_coins),
  journey: String(v.journey_level_coins),
})

/** Parses a draft; returns the payload or a message for the first invalid field. */
export function parseDraft(
  d: Draft
): { value: RewardSettings } | { error: string } {
  const num = (s: string, label: string): number | string => {
    if (!/^\d+$/.test(s.trim()))
      return `${label}: enter a whole number of coins (0 or more).`
    const n = Number(s)
    return n > MAX_REWARD_COINS
      ? `${label}: at most ${MAX_REWARD_COINS.toLocaleString()} coins.`
      : n
  }
  const schedule: number[] = []
  for (let i = 0; i < d.schedule.length; i++) {
    const n = num(d.schedule[i], `Day ${i + 1}`)
    if (typeof n === "string") return { error: n }
    schedule.push(n)
  }
  const welcome = num(d.welcome, "Welcome bonus")
  if (typeof welcome === "string") return { error: welcome }
  const exam = num(d.exam, "Exam completion")
  if (typeof exam === "string") return { error: exam }
  const journey = num(d.journey, "Journey level")
  if (typeof journey === "string") return { error: journey }
  return {
    value: {
      daily_reward_schedule: schedule,
      welcome_bonus_coins: welcome,
      exam_completion_coins: exam,
      journey_level_coins: journey,
    },
  }
}

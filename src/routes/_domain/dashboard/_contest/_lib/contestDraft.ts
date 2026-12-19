import { fromLocalInput, toLocalInput } from "@/lib/datetime"
import { numberError } from "@/lib/validation"
import type { FormErrors } from "@/hooks/use-form-draft"
import type { ContestItem, ContestPayload } from "../_types/contest.types"

export const CONTEST_TITLE_MAX = 200
export const CONTEST_QUESTIONS_MIN = 1
export const CONTEST_QUESTIONS_MAX = 200
export const CONTEST_MINUTES_MIN = 1
export const CONTEST_MINUTES_MAX = 600
export const CONTEST_FEE_MIN = 0
export const CONTEST_FEE_MAX = 1_000_000
export const CONTEST_MAX_PLAYERS_MIN = 2
export const CONTEST_MAX_PLAYERS_MAX = 100_000
export const CONTEST_PRIZES_MAX = 100
export const CONTEST_PRIZE_COINS_MIN = 1
export const CONTEST_PRIZE_COINS_MAX = 10_000_000

export interface PrizeRow {
  key: number
  coins: string
}

export interface ContestDraft {
  title: string
  description: string
  categoryId: string
  gradeId: string
  schoolId: string
  questionsCount: string
  timeLimitMinutes: string
  maxParticipants: string
  entryFeeCoins: string
  prizes: PrizeRow[]
  thumbnailUrl: string
  startDate: string
  endDate: string
}

export const nextPrizeKey = (prizes: PrizeRow[]) =>
  prizes.reduce((max, p) => Math.max(max, p.key), 0) + 1

/** Pure & deterministic so `useFormDraft`'s JSON comparison never starts dirty. */
export const toContestDraft = (contest: ContestItem | null): ContestDraft =>
  contest
    ? {
        title: contest.title,
        description: contest.description ?? "",
        categoryId: contest.category_id ?? "",
        gradeId: contest.grade_id ?? "",
        schoolId: contest.school_id ?? "",
        questionsCount: String(contest.questions_count),
        timeLimitMinutes: String(contest.time_limit_minutes),
        maxParticipants: contest.max_participants
          ? String(contest.max_participants)
          : "",
        entryFeeCoins: String(contest.entry_fee_coins),
        prizes: [...contest.prize_distribution]
          .sort((a, b) => a.rank - b.rank)
          .map((t, i) => ({ key: i + 1, coins: String(t.coins) })),
        thumbnailUrl: contest.thumbnail_url ?? "",
        startDate: toLocalInput(contest.start_date),
        endDate: toLocalInput(contest.end_date),
      }
    : {
        title: "",
        description: "",
        categoryId: "",
        gradeId: "",
        schoolId: "",
        questionsCount: "10",
        timeLimitMinutes: "30",
        maxParticipants: "",
        entryFeeCoins: "0",
        prizes: [
          { key: 1, coins: "100" },
          { key: 2, coins: "50" },
          { key: 3, coins: "25" },
        ],
        thumbnailUrl: "",
        startDate: "",
        endDate: "",
      }

export const prizeCoinsError = (coins: string) =>
  numberError(coins, CONTEST_PRIZE_COINS_MIN, CONTEST_PRIZE_COINS_MAX)

export const validateContestDraft = (
  draft: ContestDraft
): FormErrors<ContestDraft> => {
  const title = draft.title.trim()
  const startDate = fromLocalInput(draft.startDate)
  const endDate = fromLocalInput(draft.endDate)
  const invalidPrize = draft.prizes.find((p) => prizeCoinsError(p.coins))

  return {
    title: !title
      ? "Enter a title."
      : title.length > CONTEST_TITLE_MAX
        ? `Use ${CONTEST_TITLE_MAX} characters or fewer.`
        : undefined,
    startDate: startDate ? undefined : "Choose a start time.",
    endDate: !endDate
      ? "Choose an end time."
      : startDate && endDate <= startDate
        ? "Set the end after the start."
        : undefined,
    questionsCount: numberError(
      draft.questionsCount,
      CONTEST_QUESTIONS_MIN,
      CONTEST_QUESTIONS_MAX
    ),
    timeLimitMinutes: numberError(
      draft.timeLimitMinutes,
      CONTEST_MINUTES_MIN,
      CONTEST_MINUTES_MAX
    ),
    entryFeeCoins: numberError(
      draft.entryFeeCoins,
      CONTEST_FEE_MIN,
      CONTEST_FEE_MAX
    ),
    maxParticipants: draft.maxParticipants.trim()
      ? numberError(
          draft.maxParticipants,
          CONTEST_MAX_PLAYERS_MIN,
          CONTEST_MAX_PLAYERS_MAX
        )
      : undefined,
    prizes:
      draft.prizes.length > CONTEST_PRIZES_MAX
        ? `Use ${CONTEST_PRIZES_MAX} prize ranks or fewer.`
        : invalidPrize
          ? "Enter a whole number of coins for every rank, or remove the row."
          : undefined,
  }
}

export const toContestPayload = (
  draft: ContestDraft,
  isAdmin: boolean
): ContestPayload => ({
  title: draft.title.trim(),
  description: draft.description.trim() || null,
  categoryId: draft.categoryId || null,
  gradeId: draft.gradeId || null,
  ...(isAdmin ? { schoolId: draft.schoolId || null } : {}),
  questionsCount: Number(draft.questionsCount),
  timeLimitMinutes: Number(draft.timeLimitMinutes),
  maxParticipants: draft.maxParticipants.trim()
    ? Number(draft.maxParticipants)
    : null,
  entryFeeCoins: Number(draft.entryFeeCoins),
  prizeDistribution: draft.prizes.map((p, i) => ({
    rank: i + 1,
    coins: Number(p.coins),
  })),
  thumbnailUrl: draft.thumbnailUrl || null,
  startDate: fromLocalInput(draft.startDate)!,
  endDate: fromLocalInput(draft.endDate)!,
})

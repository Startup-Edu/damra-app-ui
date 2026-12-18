export type BattleStatus = "WAITING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED"
export type BattleMode = "ONE_VS_ONE" | "GROUP"

export const BATTLE_STATUS_LABEL: Record<BattleStatus, string> = {
  WAITING: "Waiting",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
}
export const BATTLE_MODE_LABEL: Record<BattleMode, string> = {
  ONE_VS_ONE: "1 vs 1",
  GROUP: "Group",
}

export interface BattleUser {
  id: string
  name: string | null
  email: string
}

export interface BattleListItem {
  id: string
  room_code: string
  battle_name: string | null
  mode: BattleMode
  status: BattleStatus
  entry_coins: number
  max_participants: number
  questions_per_battle: number
  participant_count: number
  coins_wagered: number
  host: BattleUser
  winner: BattleUser | null
  cancelled_at: string | null
  created_at: string
  updated_at: string
}

export interface BattleLeaderboardRow {
  position: number
  id: string
  user: BattleUser
  score: number
  answered: number
  correct: number
  is_winner: boolean
  is_host: boolean
  is_ready: boolean
  finished_at: string | null
  joined_at: string
  answers: Array<{
    question_id: string
    answered: boolean
    is_correct: boolean | null
  }>
}

export interface BattleDetail extends Omit<
  BattleListItem,
  "participant_count"
> {
  category_id: string | null
  package_id: string | null
  cancelled_by: BattleUser | null
  cancel_reason: string | null
  question_count: number
  leaderboard: BattleLeaderboardRow[]
}

export interface BattleStats {
  days: number
  total: number
  by_status: {
    waiting: number
    in_progress: number
    completed: number
    cancelled: number
  }
  by_mode: { one_vs_one: number; group: number }
  stale_rooms: number
  coins_wagered: number
  average_participants: number | null
  abandonment_rate: number | null
  per_day: Array<{ day: string; battles: number; completed: number }>
}

export interface BattleListParams {
  page: number
  limit: number
  search?: string
  status?: BattleStatus
  mode?: BattleMode
  from?: string
  to?: string
  staleMinutes?: number
}

export type ContestStatus =
  | "DRAFT"
  | "SCHEDULED"
  | "LIVE"
  | "ENDED"
  | "SETTLED"
  | "CANCELLED"

export const CONTEST_STATUSES: ContestStatus[] = [
  "DRAFT",
  "SCHEDULED",
  "LIVE",
  "ENDED",
  "SETTLED",
  "CANCELLED",
]

export const CONTEST_STATUS_LABEL: Record<ContestStatus, string> = {
  DRAFT: "Draft",
  SCHEDULED: "Scheduled",
  LIVE: "Live",
  ENDED: "Ended — awaiting settlement",
  SETTLED: "Settled",
  CANCELLED: "Cancelled",
}

export interface PrizeTier {
  rank: number
  coins: number
}

export interface ContestItem {
  id: string
  title: string
  description: string | null
  status: ContestStatus
  category_id: string | null
  grade_id: string | null
  school_id: string | null
  school: { id: string; name_en: string; name_kh: string } | null
  questions_count: number
  time_limit_minutes: number
  max_participants: number | null
  entry_fee_coins: number
  prize_distribution: PrizeTier[]
  total_prize_coins: number
  thumbnail_url: string | null
  start_date: string
  end_date: string
  questions_frozen: boolean
  settled_at: string | null
  cancelled_at: string | null
  cancel_reason: string | null
  created_by: string | null
  created_at: string
  updated_at: string
  participant_count: number
  completed_count: number
  entry_fees_collected: number
}

export interface ContestPayload {
  title: string
  description: string | null
  categoryId: string | null
  gradeId: string | null
  schoolId?: string | null
  questionsCount: number
  timeLimitMinutes: number
  maxParticipants: number | null
  entryFeeCoins: number
  prizeDistribution: PrizeTier[]
  thumbnailUrl: string | null
  startDate: string
  endDate: string
}

export interface ContestPlayer {
  id: string
  user_id: string
  name: string | null
  email: string | null
  status: "JOINED" | "IN_PROGRESS" | "COMPLETED"
  entry_fee_paid: number
  score: number
  answered: number
  rank: number | null
  prize_coins: number
  joined_at: string
  started_at: string | null
  finished_at: string | null
  time_taken_ms?: number | null
}

export interface ContestListParams {
  page: number
  limit: number
  search?: string
  status?: ContestStatus
  schoolId?: string
}

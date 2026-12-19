import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { apiClient } from "@/api/client"
import { toParams, type ApiEnvelope } from "@/api/types"

const BASE = "/admin/reports"
/** Reports are bucketed by calendar day in Cambodia. */
export const REPORT_TZ = "Asia/Phnom_Penh"

export interface ReportRange {
  from: string
  to: string
}

export interface DailyRow {
  day: string
  active_players: number
  new_players: number
  quizzes_started: number
  quizzes_completed: number
  coins_issued: number
  coins_spent: number
  battles_completed: number
  exam_attempts: number
  contest_attempts: number
}

export interface ReportTotals {
  active_players: number
  avg_daily_active: number
  new_players: number
  quizzes_started: number
  quizzes_completed: number
  quiz_completion_rate: number | null
  coins_issued: number
  coins_spent: number
  battles_completed: number
  exam_attempts: number
  contest_attempts: number
}

export interface ReportOverview {
  range: ReportRange & { tz: string; days: number }
  previous_range: ReportRange
  totals: ReportTotals
  previous_totals: ReportTotals
  daily: DailyRow[]
}

export interface ParticipationRow {
  id: string
  title: string
  starts_at: string
  status: string
  school: string | null
  registered: number
  started: number
  finished: number
  completion_rate: number | null
  avg_score: number | null
  entry_fees?: number
  prizes_paid?: number
}

export interface ParticipationReport {
  exams: ParticipationRow[]
  contests: ParticipationRow[]
}

const q = (r: ReportRange) =>
  toParams({ from: r.from, to: r.to, tz: REPORT_TZ })

export const reportService = {
  overview: (r: ReportRange) =>
    apiClient.get<ApiEnvelope<ReportOverview>>(`${BASE}/overview`, {
      params: q(r),
    }),
  participation: (r: ReportRange) =>
    apiClient.get<ApiEnvelope<ParticipationReport>>(`${BASE}/participation`, {
      params: q(r),
    }),
  export: (report: "daily" | "participation", r: ReportRange) =>
    apiClient.download(`${BASE}/export`, {
      params: { ...q(r), report },
      fallbackName: `damra-${report}.csv`,
    }),
}

export function useReportOverviewQuery(r: ReportRange) {
  return useQuery({
    queryKey: ["reports", "overview", r],
    queryFn: () => reportService.overview(r),
    placeholderData: keepPreviousData,
  })
}

export function useParticipationQuery(r: ReportRange) {
  return useQuery({
    queryKey: ["reports", "participation", r],
    queryFn: () => reportService.participation(r),
    placeholderData: keepPreviousData,
  })
}

export function useExportReportMutation() {
  return useMutation({
    mutationFn: ({
      report,
      range,
    }: {
      report: "daily" | "participation"
      range: ReportRange
    }) => reportService.export(report, range),
    onSuccess: (f) => toast.success(`Downloaded ${f}`),
    onError: (e: Error) => toast.error(e.message),
  })
}

/** YYYY-MM-DD of `date` as a calendar day in `tz`. */
export function dayIn(date: Date, tz = REPORT_TZ): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

/** Last `days` days ending today (Cambodia). */
export function lastDays(days: number, now = new Date()): ReportRange {
  const to = dayIn(now)
  const d = new Date(`${to}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - (days - 1))
  return { from: d.toISOString().slice(0, 10), to }
}

/** % change vs the previous period; null when there is nothing to compare. */
export function percentChange(
  current: number,
  previous: number
): number | null {
  if (previous === 0) return current === 0 ? 0 : null
  return Math.round(((current - previous) / previous) * 1000) / 10
}

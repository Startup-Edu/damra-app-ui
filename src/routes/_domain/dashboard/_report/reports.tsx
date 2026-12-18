import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Loader2,
  Minus,
} from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { formatDateTime } from "@/lib/datetime"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DataTable,
  DateRangeFilter,
  type DataTableColumn,
  type DateRangeValue,
} from "@/components/ui/shared"
import { ChartCard } from "@/components/charts/ChartCard"
import { formatDay } from "@/components/charts/scale"
import type { ChartRow } from "@/components/charts/TimeSeriesChart"
import {
  lastDays,
  percentChange,
  useExportReportMutation,
  useParticipationQuery,
  useReportOverviewQuery,
  type ParticipationRow,
  type ReportRange,
} from "./_hooks/useReports"

export const Route = createFileRoute("/_domain/dashboard/_report/reports")({
  beforeLoad: requirePermission("read:reports"),
  component: ReportsPage,
})

const PRESETS = [7, 30, 90] as const
const localDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

function Delta({ current, previous }: { current: number; previous: number }) {
  const change = percentChange(current, previous)
  if (change === null) return <span>new vs previous period</span>
  const Icon = change > 0 ? ArrowUpRight : change < 0 ? ArrowDownRight : Minus
  return (
    <span className="inline-flex items-center gap-0.5">
      <Icon className="size-3" aria-hidden />
      {change > 0 ? "+" : ""}
      {change}% vs previous period
    </span>
  )
}

function Kpi({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint: React.ReactNode
}) {
  return (
    <Card className="py-4">
      <CardContent className="px-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold">{value}</p>
        <div className="text-[11px] text-muted-foreground">{hint}</div>
      </CardContent>
    </Card>
  )
}

function ReportsPage() {
  const [preset, setPreset] = useState<number | null>(30)
  const [custom, setCustom] = useState<DateRangeValue | undefined>()
  const range: ReportRange = useMemo(() => {
    if (preset === null && custom?.from) {
      return {
        from: localDay(custom.from),
        to: localDay(custom.to ?? custom.from),
      }
    }
    return lastDays(preset ?? 30)
  }, [preset, custom])

  const overview = useReportOverviewQuery(range)
  const participation = useParticipationQuery(range)
  const exporter = useExportReportMutation()
  const o = overview.data?.data
  const t = o?.totals
  const p = o?.previous_totals
  const daily = o?.daily as unknown as ChartRow[] | undefined

  const columns = useMemo<DataTableColumn<ParticipationRow>[]>(
    () => [
      {
        id: "title",
        header: "Title",
        cell: (r) => (
          <div className="min-w-0 text-xs">
            <div className="truncate font-medium">{r.title}</div>
            <div className="truncate text-[10px] text-muted-foreground">
              {r.school ?? "All schools"} · {r.status}
            </div>
          </div>
        ),
      },
      {
        id: "start",
        header: "Starts",
        cell: (r) => (
          <span className="text-xs whitespace-nowrap tabular-nums">
            {formatDateTime(r.starts_at)}
          </span>
        ),
      },
      {
        id: "reg",
        header: "Registered",
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (r) => (
          <span className="text-xs tabular-nums">{r.registered}</span>
        ),
      },
      {
        id: "fin",
        header: "Finished",
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (r) => <span className="text-xs tabular-nums">{r.finished}</span>,
      },
      {
        id: "rate",
        header: "Completion",
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (r) => (
          <span className="text-xs tabular-nums">
            {r.completion_rate === null ? "—" : `${r.completion_rate}%`}
          </span>
        ),
      },
      {
        id: "avg",
        header: "Avg score",
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (r) => (
          <span className="text-xs tabular-nums">{r.avg_score ?? "—"}</span>
        ),
      },
    ],
    []
  )
  const contestColumns = useMemo<DataTableColumn<ParticipationRow>[]>(
    () => [
      ...columns,
      {
        id: "coins",
        header: "Fees / prizes",
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (r) => (
          <span className="text-xs tabular-nums">
            {(r.entry_fees ?? 0).toLocaleString()} /{" "}
            {(r.prizes_paid ?? 0).toLocaleString()}
          </span>
        ),
      },
    ],
    [columns]
  )

  const exportBtn = (report: "daily" | "participation", text: string) => (
    <Button
      variant="outline"
      size="sm"
      className="h-8"
      disabled={exporter.isPending}
      onClick={() => exporter.mutate({ report, range })}
    >
      {exporter.isPending && exporter.variables?.report === report ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <Download className="size-3.5" />
      )}
      {text}
    </Button>
  )

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="Reports"
        description={`Player activity, quizzes, coins and assessments. Days are Cambodia time (${formatDay(range.from)} – ${formatDay(range.to)}).`}
      />

      <div className="flex flex-wrap items-center gap-2">
        <div
          className="inline-flex rounded-md border p-0.5"
          role="group"
          aria-label="Period"
        >
          {PRESETS.map((d) => (
            <Button
              key={d}
              size="sm"
              variant={preset === d ? "secondary" : "ghost"}
              aria-pressed={preset === d}
              className="h-7"
              onClick={() => {
                setPreset(d)
                setCustom(undefined)
              }}
            >
              {d} days
            </Button>
          ))}
        </div>
        <DateRangeFilter
          value={custom}
          placeholder="Custom range"
          onChange={(v) => {
            setCustom(v)
            setPreset(v?.from ? null : 30)
          }}
        />
        <div className="ml-auto flex gap-2">
          {exportBtn("daily", "Daily CSV")}
          {exportBtn("participation", "Participation CSV")}
        </div>
      </div>

      {overview.isError ? (
        <Card>
          <CardContent className="flex items-center justify-between gap-3 py-4 text-sm">
            <span>
              Couldn't load the report. {(overview.error as Error)?.message}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => overview.refetch()}
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {!t || !p ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))
            ) : (
              <>
                <Kpi
                  label="Active players"
                  value={t.active_players.toLocaleString()}
                  hint={
                    <Delta
                      current={t.active_players}
                      previous={p.active_players}
                    />
                  }
                />
                <Kpi
                  label="New players"
                  value={t.new_players.toLocaleString()}
                  hint={
                    <Delta current={t.new_players} previous={p.new_players} />
                  }
                />
                <Kpi
                  label="Quizzes completed"
                  value={t.quizzes_completed.toLocaleString()}
                  hint={
                    t.quiz_completion_rate === null
                      ? "No quizzes started"
                      : `${t.quiz_completion_rate}% of ${t.quizzes_started.toLocaleString()} started`
                  }
                />
                <Kpi
                  label="Coins issued"
                  value={t.coins_issued.toLocaleString()}
                  hint={`${t.coins_spent.toLocaleString()} spent · net ${(t.coins_issued - t.coins_spent).toLocaleString()}`}
                />
              </>
            )}
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <ChartCard
              title="Daily active players"
              description={
                t
                  ? `Players who played, battled, sat an exam or contest, or claimed a reward · avg ${t.avg_daily_active}/day`
                  : undefined
              }
              data={daily}
              isLoading={overview.isLoading}
              series={[
                {
                  key: "active_players",
                  label: "Active players",
                  color: "var(--viz-1)",
                },
              ]}
              area
            />
            <ChartCard
              title="New players"
              description="Player accounts created per day"
              data={daily}
              isLoading={overview.isLoading}
              kind="bar"
              series={[
                {
                  key: "new_players",
                  label: "New players",
                  color: "var(--viz-1)",
                },
              ]}
            />
            <ChartCard
              title="Quizzes started vs completed"
              data={daily}
              isLoading={overview.isLoading}
              series={[
                {
                  key: "quizzes_started",
                  label: "Started",
                  color: "var(--viz-1)",
                },
                {
                  key: "quizzes_completed",
                  label: "Completed",
                  color: "var(--viz-2)",
                },
              ]}
            />
            <ChartCard
              title="Coins issued vs spent"
              description={
                <>
                  Opening balances excluded ·{" "}
                  <Link to="/dashboard/coin-ledger" className="underline">
                    Coin ledger
                  </Link>
                </>
              }
              data={daily}
              isLoading={overview.isLoading}
              series={[
                { key: "coins_issued", label: "Issued", color: "var(--viz-1)" },
                { key: "coins_spent", label: "Spent", color: "var(--viz-2)" },
              ]}
            />
          </div>
        </>
      )}

      <Card className="gap-3">
        <CardHeader>
          <CardTitle className="text-sm">
            Exam & contest participation
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Starting in this period
            {t
              ? ` · ${t.exam_attempts.toLocaleString()} exam and ${t.contest_attempts.toLocaleString()} contest attempts, ${t.battles_completed.toLocaleString()} battles completed`
              : ""}
          </p>
        </CardHeader>
        <CardContent className="px-0">
          <Tabs defaultValue="exams">
            <TabsList className="mx-4">
              <TabsTrigger value="exams">
                Exams ({participation.data?.data.exams.length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="contests">
                Contests ({participation.data?.data.contests.length ?? 0})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="exams">
              <DataTable
                columns={columns}
                rows={participation.data?.data.exams ?? []}
                getRowId={(r) => r.id}
                isLoading={participation.isLoading}
                isError={participation.isError}
                onRetry={() => participation.refetch()}
                empty={{ title: "No exams in this period" }}
              />
            </TabsContent>
            <TabsContent value="contests">
              <DataTable
                columns={contestColumns}
                rows={participation.data?.data.contests ?? []}
                getRowId={(r) => r.id}
                isLoading={participation.isLoading}
                isError={participation.isError}
                onRetry={() => participation.refetch()}
                empty={{ title: "No contests in this period" }}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

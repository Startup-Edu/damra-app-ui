import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import {
  ArrowLeft,
  Ban,
  CalendarCheck,
  Download,
  Pencil,
  Trash2,
  Trophy,
  Undo2,
} from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { formatDateTime, formatDuration } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ConfirmationModal,
  DataTable,
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import {
  useContestActionMutation,
  useContestLeaderboardQuery,
  useContestParticipantsQuery,
  useContestQuery,
  useExportContestMutation,
} from "./_hooks/useContests"
import { ContestDialog } from "./_components/ContestDialog"
import { CancelContestDialog } from "./_components/CancelContestDialog"
import { ContestStatusBadge } from "./_components/ContestStatusBadge"
import type { ContestItem, ContestPlayer } from "./_types/contest.types"

export const Route = createFileRoute(
  "/_domain/dashboard/_contest/contests_/$contestId"
)({
  beforeLoad: requirePermission("read:contests"),
  component: ContestDetailPage,
})

type Confirm = null | "schedule" | "unschedule" | "settle" | "delete"

const CONFIRM_COPY: Record<
  Exclude<Confirm, null>,
  { title: string; text: (c: ContestItem) => string; cta: string }
> = {
  schedule: {
    title: "Schedule contest",
    text: (c) =>
      `Players can join now and the contest goes live automatically at ${formatDateTime(c.start_date)}.`,
    cta: "Schedule",
  },
  unschedule: {
    title: "Back to draft",
    text: () =>
      "Players will no longer see the contest until you schedule it again.",
    cta: "Move to draft",
  },
  settle: {
    title: "Settle and pay prizes",
    text: (c) =>
      `Ranks are frozen and up to ${c.total_prize_coins.toLocaleString()} coins are paid to the winners. This happens once and can't be undone.`,
    cta: "Settle & pay",
  },
  delete: {
    title: "Delete contest",
    text: () =>
      "The draft is removed. This is only possible while nobody has joined.",
    cta: "Delete",
  },
}

function Tile({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint?: string
}) {
  return (
    <Card className="py-4">
      <CardContent className="space-y-0.5 px-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-semibold tabular-nums">{value}</p>
        {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}

function ContestDetailPage() {
  const { contestId } = Route.useParams()
  const user = useAuthStore((s) => s.user)
  const { data, isLoading, isError } = useContestQuery(contestId)
  const c = data?.data
  const [editOpen, setEditOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [confirm, setConfirm] = useState<Confirm>(null)
  const action = useContestActionMutation()
  const exportCsv = useExportContestMutation()
  const navigate = Route.useNavigate()

  if (isLoading) return <Skeleton className="h-64 w-full" />
  if (isError || !c) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Contest not found</AlertTitle>
        <AlertDescription>
          It may have been deleted, or it belongs to another school.{" "}
          <Link to="/dashboard/contests" className="underline">
            Back to contests
          </Link>
        </AlertDescription>
      </Alert>
    )
  }

  const canUpdate = can(user, "update:contests")
  const editable =
    canUpdate &&
    (c.status === "DRAFT" ||
      (c.status === "SCHEDULED" && c.participant_count === 0))
  const live = c.status === "LIVE"

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-1.5">
          <Link
            to="/dashboard/contests"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> Contests
          </Link>
          <h1 className="truncate text-xl font-bold tracking-tight">
            {c.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ContestStatusBadge status={c.status} />
            <span>
              {formatDateTime(c.start_date)} → {formatDateTime(c.end_date)}
            </span>
            <span>· {c.questions_count} questions</span>
            <span>· {c.time_limit_minutes} min per attempt</span>
            <span>· {c.school ? c.school.name_en : "All schools"}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {editable && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="mr-1.5 size-3.5" /> Edit
            </Button>
          )}
          {canUpdate && c.status === "DRAFT" && (
            <Button size="sm" onClick={() => setConfirm("schedule")}>
              <CalendarCheck className="mr-1.5 size-3.5" /> Schedule
            </Button>
          )}
          {canUpdate &&
            c.status === "SCHEDULED" &&
            c.participant_count === 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirm("unschedule")}
              >
                <Undo2 className="mr-1.5 size-3.5" /> Back to draft
              </Button>
            )}
          {can(user, "settle:contests") && c.status === "ENDED" && (
            <Button size="sm" onClick={() => setConfirm("settle")}>
              <Trophy className="mr-1.5 size-3.5" /> Settle & pay prizes
            </Button>
          )}
          {canUpdate && !["SETTLED", "CANCELLED"].includes(c.status) && (
            <Button
              variant="outline"
              size="sm"
              className="text-destructive"
              onClick={() => setCancelOpen(true)}
            >
              <Ban className="mr-1.5 size-3.5" /> Cancel
            </Button>
          )}
          {can(user, "delete:contests") &&
            c.participant_count === 0 &&
            ["DRAFT", "SCHEDULED", "CANCELLED"].includes(c.status) && (
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => setConfirm("delete")}
              >
                <Trash2 className="mr-1.5 size-3.5" /> Delete
              </Button>
            )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportCsv.mutate(c.id)}
            disabled={exportCsv.isPending || c.completed_count === 0}
          >
            <Download className="mr-1.5 size-3.5" /> Export CSV
          </Button>
        </div>
      </div>

      {c.status === "ENDED" && !can(user, "settle:contests") && (
        <Alert>
          <AlertTitle>Waiting for settlement</AlertTitle>
          <AlertDescription>
            An administrator reviews the results and pays the prizes.
          </AlertDescription>
        </Alert>
      )}
      {c.status === "CANCELLED" && (
        <Alert>
          <AlertTitle>Cancelled {formatDateTime(c.cancelled_at)}</AlertTitle>
          <AlertDescription>
            {c.cancel_reason ? `Reason: ${c.cancel_reason}. ` : ""}Entry fees
            were refunded.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile
          label="Players"
          value={String(c.participant_count)}
          hint={
            c.max_participants ? `of ${c.max_participants} places` : "No limit"
          }
        />
        <Tile label="Finished" value={String(c.completed_count)} />
        <Tile
          label="Entry fees collected"
          value={c.entry_fees_collected.toLocaleString()}
          hint={
            c.entry_fee_coins ? `${c.entry_fee_coins} per player` : "Free entry"
          }
        />
        <Tile
          label="Prize pool"
          value={c.total_prize_coins.toLocaleString()}
          hint={
            c.settled_at
              ? `Paid ${formatDateTime(c.settled_at)}`
              : "Paid at settlement"
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <Tabs defaultValue="leaderboard">
          <TabsList>
            <TabsTrigger value="leaderboard">
              Leaderboard{live ? " (live)" : ""}
            </TabsTrigger>
            <TabsTrigger value="players">Players</TabsTrigger>
          </TabsList>
          <TabsContent value="leaderboard" className="mt-3">
            <LeaderboardTab contest={c} />
          </TabsContent>
          <TabsContent value="players" className="mt-3">
            <PlayersTab contestId={c.id} />
          </TabsContent>
        </Tabs>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-sm">Prizes</CardTitle>
          </CardHeader>
          <CardContent>
            {c.prize_distribution.length === 0 ? (
              <p className="text-xs text-muted-foreground">No prizes.</p>
            ) : (
              <ol className="space-y-1.5 text-xs">
                {c.prize_distribution.map((t) => (
                  <li
                    key={t.rank}
                    className="flex justify-between tabular-nums"
                  >
                    <span className="text-muted-foreground">Rank {t.rank}</span>
                    <span className="font-medium">
                      {t.coins.toLocaleString()} coins
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {c.description && (
              <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
                {c.description}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <ContestDialog open={editOpen} onOpenChange={setEditOpen} contest={c} />
      <CancelContestDialog
        contest={cancelOpen ? c : null}
        onOpenChange={setCancelOpen}
      />
      <ConfirmationModal
        open={!!confirm}
        onOpenChange={(o) => !o && setConfirm(null)}
        title={confirm ? CONFIRM_COPY[confirm].title : ""}
        description={confirm ? CONFIRM_COPY[confirm].text(c) : ""}
        variant={
          confirm === "delete"
            ? "destructive"
            : confirm === "settle"
              ? "warning"
              : "info"
        }
        confirmText={confirm ? CONFIRM_COPY[confirm].cta : ""}
        isPending={action.isPending}
        onConfirm={() =>
          confirm &&
          action.mutate(
            { id: c.id, action: confirm },
            {
              onSuccess: () => {
                if (confirm === "delete")
                  navigate({ to: "/dashboard/contests" })
                setConfirm(null)
              },
            }
          )
        }
      />
    </div>
  )
}

function LeaderboardTab({ contest }: { contest: ContestItem }) {
  const { data, isLoading, isError, refetch } = useContestLeaderboardQuery(
    contest.id,
    contest.status === "LIVE"
  )
  const settled = contest.status === "SETTLED"
  const columns = useMemo<DataTableColumn<ContestPlayer>[]>(
    () => [
      {
        id: "rank",
        header: "#",
        headClassName: "w-12",
        cell: (p) => (
          <span className="font-semibold tabular-nums">{p.rank}</span>
        ),
      },
      {
        id: "player",
        header: "Player",
        cell: (p) => (
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold">
              {p.name ?? "—"}
            </div>
            <div className="truncate text-[11px] text-muted-foreground">
              {p.email}
            </div>
          </div>
        ),
      },
      {
        id: "score",
        header: "Score",
        cell: (p) => (
          <span className="text-xs tabular-nums">
            {p.score}/{contest.questions_count}
          </span>
        ),
      },
      {
        id: "time",
        header: "Time",
        cell: (p) => (
          <span className="text-xs tabular-nums">
            {formatDuration(p.time_taken_ms ?? null)}
          </span>
        ),
      },
      {
        id: "prize",
        header: settled ? "Prize paid" : "Prize (projected)",
        cell: (p) => (
          <span className="text-xs tabular-nums">
            {p.prize_coins ? `${p.prize_coins.toLocaleString()} coins` : "—"}
          </span>
        ),
      },
    ],
    [contest.questions_count, settled]
  )
  return (
    <Card className="py-0">
      <CardContent className="p-0">
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(p) => p.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          empty={{
            title: "No finished attempts yet",
            description:
              contest.status === "LIVE"
                ? "Updates every 15 seconds while the contest is live."
                : "Players appear here once they finish.",
          }}
        />
      </CardContent>
    </Card>
  )
}

const PLAYER_STATUS: Record<ContestPlayer["status"], string> = {
  JOINED: "Joined",
  IN_PROGRESS: "Playing",
  COMPLETED: "Finished",
}

function PlayersTab({ contestId }: { contestId: string }) {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const debounced = useDebouncedValue(search, 350)
  const { data, isLoading, isFetching, isError, refetch } =
    useContestParticipantsQuery(contestId, {
      page,
      limit: 50,
      search: debounced || undefined,
    })
  const columns = useMemo<DataTableColumn<ContestPlayer>[]>(
    () => [
      {
        id: "player",
        header: "Player",
        cell: (p) => (
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold">
              {p.name ?? "—"}
            </div>
            <div className="truncate text-[11px] text-muted-foreground">
              {p.email}
            </div>
          </div>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: (p) => <span className="text-xs">{PLAYER_STATUS[p.status]}</span>,
      },
      {
        id: "answered",
        header: "Answered",
        cell: (p) => <span className="text-xs tabular-nums">{p.answered}</span>,
      },
      {
        id: "fee",
        header: "Fee paid",
        cell: (p) => (
          <span className="text-xs tabular-nums">
            {p.entry_fee_paid || "—"}
          </span>
        ),
      },
      {
        id: "joined",
        header: "Joined",
        cell: (p) => (
          <span className="text-xs tabular-nums">
            {formatDateTime(p.joined_at)}
          </span>
        ),
      },
    ],
    []
  )
  return (
    <Card className="py-0">
      <TableToolbar
        searchPlaceholder="Search name or email…"
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v)
          setPage(1)
        }}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />
      <CardContent className="p-0">
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(p) => p.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          searchQuery={debounced || undefined}
          onClearSearch={() => setSearch("")}
          empty={{
            title: "Nobody has joined yet",
            description:
              "Players join from the contest page in the mobile app.",
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: 50,
            onPageChange: setPage,
            itemLabel: "players",
          }}
        />
      </CardContent>
    </Card>
  )
}

import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import {
  Ban,
  CalendarCheck,
  Download,
  MoreHorizontal,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ConfirmationModal,
  DataTable,
  StatCard,
  StatGrid,
  StatusBadge,
  TableToolbar,
  type DataTableColumn,
  type StatusMap,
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

type Tab = "leaderboard" | "players"

export const Route = createFileRoute(
  "/_domain/dashboard/_contest/contests_/$contestId"
)({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => ({
    tab:
      s.tab === "players" || s.tab === "leaderboard" ? s.tab : undefined,
  }),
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

const PLAYER_STATUS: StatusMap<ContestPlayer["status"]> = {
  JOINED: { label: "Joined", variant: "neutral" },
  IN_PROGRESS: { label: "Playing", variant: "warning" },
  COMPLETED: { label: "Finished", variant: "success" },
}

function ContestDetailPage() {
  const { contestId } = Route.useParams()
  const tab = Route.useSearch().tab ?? "leaderboard"
  const navigate = Route.useNavigate()
  const user = useAuthStore((s) => s.user)
  const { data, isLoading, isError } = useContestQuery(contestId)
  const c = data?.data
  const [editOpen, setEditOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [confirm, setConfirm] = useState<Confirm>(null)
  const action = useContestActionMutation()
  const exportCsv = useExportContestMutation()

  if (isLoading) {
    return (
      <div aria-busy className="space-y-5">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }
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
  const canDelete = can(user, "delete:contests")
  const canSettle = can(user, "settle:contests")
  const editable =
    canUpdate &&
    (c.status === "DRAFT" ||
      (c.status === "SCHEDULED" && c.participant_count === 0))
  const canUnschedule =
    canUpdate && c.status === "SCHEDULED" && c.participant_count === 0
  const canCancel = canUpdate && !["SETTLED", "CANCELLED"].includes(c.status)
  const deletable =
    canDelete &&
    c.participant_count === 0 &&
    ["DRAFT", "SCHEDULED", "CANCELLED"].includes(c.status)
  const live = c.status === "LIVE"

  return (
    <>
      <PageHeader
        back={{ to: "/dashboard/contests", label: "Contests" }}
        title={c.title}
        meta={
          <>
            <ContestStatusBadge status={c.status} />
            <span>
              {formatDateTime(c.start_date)} to {formatDateTime(c.end_date)}
            </span>
            <span>{c.questions_count} questions</span>
            <span>{c.time_limit_minutes} min per attempt</span>
            <span>{c.school ? c.school.name_en : "All schools"}</span>
          </>
        }
      >
        {editable && (
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Pencil /> Edit
          </Button>
        )}
        {canUpdate && c.status === "DRAFT" && (
          <Button onClick={() => setConfirm("schedule")}>
            <CalendarCheck /> Schedule
          </Button>
        )}
        {canSettle && c.status === "ENDED" && (
          <Button onClick={() => setConfirm("settle")}>
            <Trophy /> Settle & pay prizes
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              aria-label="More actions"
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {canUnschedule && (
              <DropdownMenuItem onSelect={() => setConfirm("unschedule")}>
                <Undo2 /> Back to draft
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              disabled={exportCsv.isPending || c.completed_count === 0}
              onSelect={() => exportCsv.mutate(c.id)}
            >
              <Download /> Export CSV
            </DropdownMenuItem>
            {(canCancel || deletable) && <DropdownMenuSeparator />}
            {canCancel && (
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setCancelOpen(true)}
              >
                <Ban /> Cancel contest
              </DropdownMenuItem>
            )}
            {deletable && (
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setConfirm("delete")}
              >
                <Trash2 /> Delete contest
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </PageHeader>

      <div className="space-y-5">
        {c.status === "ENDED" && !canSettle && (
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

        <StatGrid>
          <StatCard
            label="Players"
            value={String(c.participant_count)}
            hint={
              c.max_participants
                ? `of ${c.max_participants} places`
                : "No limit"
            }
          />
          <StatCard label="Finished" value={String(c.completed_count)} />
          <StatCard
            label="Entry fees collected"
            value={c.entry_fees_collected.toLocaleString()}
            hint={
              c.entry_fee_coins
                ? `${c.entry_fee_coins} per player`
                : "Free entry"
            }
          />
          <StatCard
            label="Prize pool"
            value={c.total_prize_coins.toLocaleString()}
            hint={
              c.settled_at
                ? `Paid ${formatDateTime(c.settled_at)}`
                : "Paid at settlement"
            }
          />
        </StatGrid>

        <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
          <Tabs
            value={tab}
            onValueChange={(t) =>
              navigate({ search: { tab: t as Tab }, replace: true })
            }
          >
            <TabsList>
              <TabsTrigger value="leaderboard" count={c.completed_count}>
                Leaderboard{live ? " (live)" : ""}
              </TabsTrigger>
              <TabsTrigger value="players" count={c.participant_count}>
                Players
              </TabsTrigger>
            </TabsList>
            <TabsContent value="leaderboard">
              <LeaderboardTab contest={c} />
            </TabsContent>
            <TabsContent value="players">
              <PlayersTab contestId={c.id} />
            </TabsContent>
          </Tabs>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Prizes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {c.prize_distribution.length === 0 ? (
                <p className="text-muted-foreground">No prizes.</p>
              ) : (
                <ol className="space-y-1.5">
                  {c.prize_distribution.map((t) => (
                    <li
                      key={t.rank}
                      className="flex justify-between gap-2 tabular-nums"
                    >
                      <span className="text-muted-foreground">
                        Rank {t.rank}
                      </span>
                      <span className="font-medium">
                        {t.coins.toLocaleString()} coins
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              {c.description && (
                <p className="text-muted-foreground">{c.description}</p>
              )}
            </CardContent>
          </Card>
        </div>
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
    </>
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
        header: "Rank",
        headClassName: "w-16",
        cell: (p) => <span className="font-medium">{p.rank}</span>,
      },
      {
        id: "player",
        header: "Player",
        mobile: "title",
        cell: (p) => (
          <div className="min-w-0">
            <div className="truncate font-medium">{p.name ?? "—"}</div>
            <div className="truncate text-xs text-muted-foreground">
              {p.email}
            </div>
          </div>
        ),
      },
      {
        id: "score",
        header: "Score",
        align: "right",
        cell: (p) => (
          <span className="tabular-nums">
            {p.score}/{contest.questions_count}
          </span>
        ),
      },
      {
        id: "time",
        header: "Time",
        align: "right",
        cell: (p) => (
          <span className="tabular-nums">
            {formatDuration(p.time_taken_ms ?? null)}
          </span>
        ),
      },
      {
        id: "prize",
        header: settled ? "Prize paid" : "Prize (projected)",
        align: "right",
        cell: (p) => (
          <span className="tabular-nums">
            {p.prize_coins ? `${p.prize_coins.toLocaleString()} coins` : "—"}
          </span>
        ),
      },
    ],
    [contest.questions_count, settled]
  )
  return (
    <Card>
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
    </Card>
  )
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
        mobile: "title",
        cell: (p) => (
          <div className="min-w-0">
            <div className="truncate font-medium">{p.name ?? "—"}</div>
            <div className="truncate text-xs text-muted-foreground">
              {p.email}
            </div>
          </div>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: (p) => <StatusBadge status={p.status} map={PLAYER_STATUS} />,
      },
      {
        id: "answered",
        header: "Answered",
        align: "right",
        cell: (p) => <span className="tabular-nums">{p.answered}</span>,
      },
      {
        id: "fee",
        header: "Fee paid",
        align: "right",
        cell: (p) => (
          <span className="tabular-nums">{p.entry_fee_paid || "—"}</span>
        ),
      },
      {
        id: "joined",
        header: "Joined",
        cell: (p) => (
          <span className="tabular-nums">{formatDateTime(p.joined_at)}</span>
        ),
      },
    ],
    []
  )
  return (
    <Card>
      <TableToolbar
        searchPlaceholder="Search name or email"
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v)
          setPage(1)
        }}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />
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
    </Card>
  )
}

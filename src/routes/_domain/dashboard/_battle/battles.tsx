import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { AlarmClock, Ban, Coins, Eye, Swords } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { formatDateTime } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DataTable,
  DateRangeFilter,
  SearchableSelect,
  TableToolbar,
  type DataTableColumn,
  type DateRangeValue,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useBattleStatsQuery, useBattlesQuery } from "./_hooks/useBattles"
import { BattleStatusBadge } from "./_components/BattleStatusBadge"
import { CancelBattleDialog } from "./_components/CancelBattleDialog"
import {
  BATTLE_MODE_LABEL,
  BATTLE_STATUS_LABEL,
  type BattleListItem,
  type BattleMode,
  type BattleStatus,
} from "./_types/battle.types"

export const Route = createFileRoute("/_domain/dashboard/_battle/battles")({
  validateSearch: (s: Record<string, unknown>): { stale?: boolean } => ({
    stale: s.stale === true || s.stale === "true" || undefined,
  }),
  beforeLoad: requirePermission("read:battles"),
  component: BattlesPage,
})

const PAGE_SIZE = 15
const STALE_MINUTES = 30
const STATUS_OPTIONS = (Object.keys(BATTLE_STATUS_LABEL) as BattleStatus[]).map(
  (s) => ({ value: s, label: BATTLE_STATUS_LABEL[s] })
)
const MODE_OPTIONS = (Object.keys(BATTLE_MODE_LABEL) as BattleMode[]).map(
  (m) => ({ value: m, label: BATTLE_MODE_LABEL[m] })
)

function Tile({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Swords
  label: string
  value: string
  hint?: React.ReactNode
}) {
  return (
    <Card className="py-4">
      <CardContent className="flex items-start gap-3 px-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="size-4" aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-semibold tabular-nums">{value}</p>
          {hint && (
            <div className="text-[11px] text-muted-foreground">{hint}</div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function BattlesPage() {
  const user = useAuthStore((s) => s.user)
  const canCancel = can(user, "update:battles")
  const navigate = Route.useNavigate()
  const stale = !!Route.useSearch().stale

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [mode, setMode] = useState("")
  const [range, setRange] = useState<DateRangeValue | undefined>()
  const debounced = useDebouncedValue(search, 350)
  const [toCancel, setToCancel] = useState<BattleListItem | null>(null)

  const stats = useBattleStatsQuery(30)
  const s = stats.data?.data
  const { data, isLoading, isFetching, isError, refetch } = useBattlesQuery({
    page,
    limit: PAGE_SIZE,
    search: debounced,
    status: stale
      ? undefined
      : ((status || undefined) as BattleStatus | undefined),
    mode: (mode || undefined) as BattleMode | undefined,
    from: range?.from?.toISOString(),
    to: range?.to
      ? new Date(range.to.getTime() + 86_399_999).toISOString()
      : undefined,
    staleMinutes: stale ? STALE_MINUTES : undefined,
  })

  const setStale = (on: boolean) => {
    setPage(1)
    navigate({ search: { stale: on || undefined }, replace: true })
  }

  const columns = useMemo<DataTableColumn<BattleListItem>[]>(
    () => [
      {
        id: "room",
        header: "Room",
        cell: (b) => (
          <div className="min-w-0">
            <Link
              to="/dashboard/battles/$battleId"
              params={{ battleId: b.id }}
              className="font-mono text-xs font-semibold hover:underline"
            >
              {b.room_code}
            </Link>
            <div className="truncate text-[10px] text-muted-foreground">
              {BATTLE_MODE_LABEL[b.mode]}
              {b.battle_name ? ` · ${b.battle_name}` : ""}
            </div>
          </div>
        ),
      },
      {
        id: "host",
        header: "Host",
        cell: (b) => (
          <div className="min-w-0 text-xs">
            <div className="truncate">{b.host.name ?? "—"}</div>
            <div className="truncate text-[10px] text-muted-foreground">
              {b.host.email}
            </div>
          </div>
        ),
      },
      {
        id: "players",
        header: "Players",
        cell: (b) => (
          <span className="text-xs tabular-nums">
            {b.participant_count}/{b.max_participants}
          </span>
        ),
      },
      {
        id: "stake",
        header: "Stake",
        cell: (b) =>
          b.entry_coins > 0 ? (
            <span className="text-xs tabular-nums">
              {b.entry_coins}{" "}
              <span className="text-muted-foreground">
                ({b.coins_wagered} pooled)
              </span>
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">Free</span>
          ),
      },
      {
        id: "status",
        header: "Status",
        cell: (b) => (
          <div className="flex flex-col items-start gap-0.5">
            <BattleStatusBadge status={b.status} />
            {b.status === "COMPLETED" && b.winner && (
              <span className="text-[10px] text-muted-foreground">
                Won by {b.winner.name}
              </span>
            )}
          </div>
        ),
      },
      {
        id: "activity",
        header: "Last activity",
        cell: (b) => (
          <span className="text-xs tabular-nums">
            {formatDateTime(b.updated_at)}
          </span>
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (b) => (
          <div className="flex justify-end gap-1">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="size-8"
              title="Open battle"
            >
              <Link
                to="/dashboard/battles/$battleId"
                params={{ battleId: b.id }}
                aria-label={`Open battle ${b.room_code}`}
              >
                <Eye className="size-4" />
              </Link>
            </Button>
            {canCancel &&
              (b.status === "WAITING" || b.status === "IN_PROGRESS") && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-8 text-destructive"
                  title="Cancel & refund"
                  onClick={() => setToCancel(b)}
                >
                  <Ban className="size-4" />
                  <span className="sr-only">Cancel battle {b.room_code}</span>
                </Button>
              )}
          </div>
        ),
      },
    ],
    [canCancel]
  )

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="Battles"
        description="Player-vs-player rooms from the mobile app. Cancel stuck rooms to refund their entry fees."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.isLoading || !s ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-21" />
          ))
        ) : (
          <>
            <Tile
              icon={Swords}
              label="Battles (30 days)"
              value={String(s.total)}
              hint={`${s.by_status.completed} completed`}
            />
            <Tile
              icon={Ban}
              label="Abandonment"
              value={
                s.abandonment_rate === null ? "—" : `${s.abandonment_rate}%`
              }
              hint={`${s.by_status.cancelled} cancelled`}
            />
            <Tile
              icon={Coins}
              label="Coins wagered"
              value={s.coins_wagered.toLocaleString()}
              hint={`avg ${s.average_participants ?? "—"} players`}
            />
            <Tile
              icon={AlarmClock}
              label={`Stuck > ${STALE_MINUTES} min`}
              value={String(s.stale_rooms)}
              hint={
                s.stale_rooms > 0 ? (
                  <button
                    type="button"
                    className="underline"
                    onClick={() => setStale(true)}
                  >
                    Show stuck rooms
                  </button>
                ) : (
                  "None"
                )
              }
            />
          </>
        )}
      </div>

      <Card className="py-0">
        <TableToolbar
          searchPlaceholder="Search room code or name…"
          searchValue={search}
          onSearchChange={(v) => {
            setSearch(v)
            setPage(1)
          }}
          filters={
            <>
              {stale ? (
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-9"
                  onClick={() => setStale(false)}
                >
                  Stuck rooms only ✕
                </Button>
              ) : (
                <SearchableSelect
                  options={STATUS_OPTIONS}
                  value={status}
                  onChange={(v) => {
                    setStatus(v)
                    setPage(1)
                  }}
                  placeholder="Any status"
                  triggerClassName="w-[150px]"
                />
              )}
              <SearchableSelect
                options={MODE_OPTIONS}
                value={mode}
                onChange={(v) => {
                  setMode(v)
                  setPage(1)
                }}
                placeholder="Any mode"
                triggerClassName="w-[130px]"
              />
              <DateRangeFilter
                value={range}
                onChange={(v) => {
                  setRange(v)
                  setPage(1)
                }}
              />
            </>
          }
          onRefresh={() =>
            Promise.all([refetch(), stats.refetch()]).then(() =>
              toast.success("Battles refreshed")
            )
          }
          isRefreshing={isFetching}
        />
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            getRowId={(b) => b.id}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            searchQuery={debounced || undefined}
            onClearSearch={() => setSearch("")}
            empty={{
              title: stale ? "No stuck rooms" : "No battles match",
              description: stale
                ? "Every waiting or running room has had activity in the last 30 minutes."
                : "Try other filters.",
            }}
            pagination={{
              page,
              totalPages: data?.total_pages ?? 1,
              totalElements: data?.total_elements ?? 0,
              pageSize: PAGE_SIZE,
              onPageChange: setPage,
              itemLabel: "battles",
            }}
          />
        </CardContent>
      </Card>

      <CancelBattleDialog
        battle={
          toCancel
            ? {
                id: toCancel.id,
                room_code: toCancel.room_code,
                entry_coins: toCancel.entry_coins,
                participants: toCancel.participant_count,
              }
            : null
        }
        onOpenChange={(o) => !o && setToCancel(null)}
      />
    </div>
  )
}

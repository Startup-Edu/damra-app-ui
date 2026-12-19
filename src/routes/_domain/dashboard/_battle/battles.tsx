import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { AlarmClock, Ban, Coins, Eye, Swords, X } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { formatDateTime } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import {
  DataTable,
  DateRangeFilter,
  SearchableSelect,
  StatCard,
  StatGrid,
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

  const activeFilterCount = [stale || status, mode, range?.from].filter(
    Boolean
  ).length
  const resetFilters = () => {
    setStatus("")
    setMode("")
    setRange(undefined)
    if (stale) setStale(false)
    else setPage(1)
  }
  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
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
              className="font-mono font-medium hover:underline"
            >
              {b.room_code}
            </Link>
            <div className="truncate text-xs text-muted-foreground">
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
          <div className="min-w-0">
            <div className="truncate">{b.host.name ?? "—"}</div>
            <div className="truncate text-xs text-muted-foreground">
              {b.host.email}
            </div>
          </div>
        ),
      },
      {
        id: "players",
        header: "Players",
        align: "right",
        cell: (b) => (
          <span className="tabular-nums">
            {b.participant_count}/{b.max_participants}
          </span>
        ),
      },
      {
        id: "stake",
        header: "Stake",
        align: "right",
        cell: (b) =>
          b.entry_coins > 0 ? (
            <span className="tabular-nums">
              {b.entry_coins}{" "}
              <span className="text-muted-foreground">
                ({b.coins_wagered} pooled)
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground">Free</span>
          ),
      },
      {
        id: "status",
        header: "Status",
        cell: (b) => (
          <div className="flex flex-col items-start gap-0.5">
            <BattleStatusBadge status={b.status} />
            {b.status === "COMPLETED" && b.winner && (
              <span className="text-xs text-muted-foreground">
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
          <span className="tabular-nums">{formatDateTime(b.updated_at)}</span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: (b) => (
          <div className="flex justify-end gap-1">
            <Button
              asChild
              variant="ghost"
              size="icon-sm"
              aria-label={`Open battle ${b.room_code}`}
              title="Open battle"
            >
              <Link
                to="/dashboard/battles/$battleId"
                params={{ battleId: b.id }}
              >
                <Eye />
              </Link>
            </Button>
            {canCancel &&
              (b.status === "WAITING" || b.status === "IN_PROGRESS") && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="text-destructive hover:bg-destructive-soft"
                  aria-label={`Cancel battle ${b.room_code}`}
                  title="Cancel and refund"
                  onClick={() => setToCancel(b)}
                >
                  <Ban />
                </Button>
              )}
          </div>
        ),
      },
    ],
    [canCancel]
  )

  const statsLoading = stats.isLoading || !s

  return (
    <>
      <PageHeader
        title="Battles"
        description="Player-vs-player rooms from the mobile app. Cancel stuck rooms to refund their entry fees."
      />

      <div className="space-y-5">
        <StatGrid>
          <StatCard
            icon={Swords}
            label="Battles (30 days)"
            value={s ? String(s.total) : ""}
            hint={s ? `${s.by_status.completed} completed` : undefined}
            loading={statsLoading}
          />
          <StatCard
            icon={Ban}
            label="Abandonment"
            value={
              s
                ? s.abandonment_rate === null
                  ? "—"
                  : `${s.abandonment_rate}%`
                : ""
            }
            hint={s ? `${s.by_status.cancelled} cancelled` : undefined}
            loading={statsLoading}
          />
          <StatCard
            icon={Coins}
            label="Coins wagered"
            value={s ? s.coins_wagered.toLocaleString() : ""}
            hint={
              s ? `avg ${s.average_participants ?? "—"} players` : undefined
            }
            loading={statsLoading}
          />
          <StatCard
            icon={AlarmClock}
            label={`Stuck > ${STALE_MINUTES} min`}
            value={s ? String(s.stale_rooms) : ""}
            loading={statsLoading}
            hint={
              s && s.stale_rooms > 0 ? (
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
        </StatGrid>

        <Card>
          <TableToolbar
            searchPlaceholder="Search room code or name"
            searchValue={search}
            onSearchChange={changeSearch}
            filters={
              <>
                {stale ? (
                  <Button variant="secondary" onClick={() => setStale(false)}>
                    Stuck rooms only <X />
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
                    triggerClassName="w-40"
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
                  triggerClassName="w-36"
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
            activeFilterCount={activeFilterCount}
            onResetFilters={resetFilters}
            onRefresh={() =>
              Promise.all([refetch(), stats.refetch()]).then(() =>
                toast.success("Battles refreshed")
              )
            }
            isRefreshing={isFetching}
          />
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            getRowId={(b) => b.id}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            searchQuery={debounced || undefined}
            onClearSearch={() => changeSearch("")}
            isFiltered={activeFilterCount > 0}
            onResetFilters={resetFilters}
            empty={{
              title: stale ? "No stuck rooms" : "No battles yet",
              description: stale
                ? "Every waiting or running room has had activity in the last 30 minutes."
                : "Player rooms from the mobile app appear here.",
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
        </Card>
      </div>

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
    </>
  )
}

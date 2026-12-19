import { createFileRoute } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Wallet,
} from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { formatDateTime } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import {
  useLedgerSummaryQuery,
  useReconciliationQuery,
  useTransactionsQuery,
} from "./_hooks/useLedger"
import { WalletSheet } from "./_components/WalletSheet"
import { CoinAmount } from "./_components/CoinAmount"
import {
  COIN_TX_LABEL,
  txLabel,
  type CoinTransaction,
  type CoinTxType,
} from "./_types/ledger.types"

export const Route = createFileRoute("/_domain/dashboard/_ledger/coin-ledger")({
  beforeLoad: requirePermission("read:wallets"),
  component: CoinLedgerPage,
})

const PAGE_SIZE = 20
const DAYS = 30
const TYPE_OPTIONS = (Object.keys(COIN_TX_LABEL) as CoinTxType[])
  .map((t) => ({ value: t, label: COIN_TX_LABEL[t] }))
  .sort((a, b) => a.label.localeCompare(b.label))
const DIRECTION_OPTIONS = [
  { value: "in", label: "Coins in" },
  { value: "out", label: "Coins out" },
]

function Tile({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Coins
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

function CoinLedgerPage() {
  const user = useAuthStore((s) => s.user)
  const canAdjust = can(user, "update:wallets")

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [type, setType] = useState("")
  const [direction, setDirection] = useState("")
  const [range, setRange] = useState<DateRangeValue | undefined>()
  const [userFilter, setUserFilter] = useState<{
    id: string
    name: string
  } | null>(null)
  const [walletUser, setWalletUser] = useState<string | null>(null)
  const [showMismatches, setShowMismatches] = useState(false)
  const debounced = useDebouncedValue(search, 350)

  const summary = useLedgerSummaryQuery(DAYS)
  const s = summary.data?.data
  const recon = useReconciliationQuery(1, 50)
  const mismatchCount = recon.data?.total_elements ?? 0

  const { data, isLoading, isFetching, isError, refetch } =
    useTransactionsQuery({
      page,
      limit: PAGE_SIZE,
      search: debounced,
      type: (type || undefined) as CoinTxType | undefined,
      direction: (direction || undefined) as "in" | "out" | undefined,
      userId: userFilter?.id,
      from: range?.from?.toISOString(),
      to: range?.to
        ? new Date(range.to.getTime() + 86_399_999).toISOString()
        : undefined,
    })

  const resetPage =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v)
      setPage(1)
    }

  const columns = useMemo<DataTableColumn<CoinTransaction>[]>(
    () => [
      {
        id: "when",
        header: "When",
        cell: (t) => (
          <span className="text-xs whitespace-nowrap tabular-nums">
            {formatDateTime(t.created_at)}
          </span>
        ),
      },
      {
        id: "user",
        header: "Player",
        cell: (t) => (
          <div className="min-w-0 text-xs">
            <button
              type="button"
              className="truncate text-left font-medium hover:underline"
              title="Open wallet"
              onClick={() => setWalletUser(t.user_id)}
            >
              {t.user.name ?? "Deleted user"}
            </button>
            <div className="truncate text-[10px] text-muted-foreground">
              {t.user.email}
            </div>
          </div>
        ),
      },
      {
        id: "type",
        header: "Type",
        cell: (t) => (
          <div className="min-w-0 text-xs">
            <div>{txLabel(t.type)}</div>
            <div
              className="max-w-[280px] truncate text-[10px] text-muted-foreground"
              title={t.description}
            >
              {t.description}
            </div>
          </div>
        ),
      },
      {
        id: "amount",
        header: "Coins",
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (t) => <CoinAmount value={t.amount} className="text-xs" />,
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (t) => (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => {
              setUserFilter({ id: t.user_id, name: t.user.name ?? t.user_id })
              setPage(1)
            }}
          >
            Only this player
          </Button>
        ),
      },
    ],
    []
  )

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="Coin Ledger"
        description="Every coin movement in the app. Balances are always the sum of a player's ledger rows."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.isLoading || !s ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-21" />
          ))
        ) : (
          <>
            <Tile
              icon={ArrowDownLeft}
              label={`Issued (${DAYS} days)`}
              value={s.issued.toLocaleString()}
              hint="Rewards, prizes, refunds"
            />
            <Tile
              icon={ArrowUpRight}
              label={`Spent (${DAYS} days)`}
              value={s.spent.toLocaleString()}
              hint="Unlocks and entry fees"
            />
            <Tile
              icon={Coins}
              label="In circulation"
              value={s.coins_in_circulation.toLocaleString()}
              hint={`${s.wallets.toLocaleString()} wallets`}
            />
            <Tile
              icon={mismatchCount ? AlertTriangle : CheckCircle2}
              label="Out of balance"
              value={recon.isLoading ? "…" : String(mismatchCount)}
              hint={
                mismatchCount > 0 ? (
                  <button
                    type="button"
                    className="underline"
                    onClick={() => setShowMismatches((v) => !v)}
                  >
                    {showMismatches ? "Hide" : "Show"} wallets
                  </button>
                ) : (
                  "Every wallet reconciles"
                )
              }
            />
          </>
        )}
      </div>

      {showMismatches && mismatchCount > 0 && (
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <AlertTriangle className="size-4 text-destructive" /> Wallets that
              don't match their ledger
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-3 text-xs text-muted-foreground">
              Something changed these balances without writing a transaction.
              Investigate before correcting with a manual adjustment.
            </p>
            <ul className="divide-y rounded-lg border text-xs">
              {(recon.data?.data ?? []).map((r) => (
                <li
                  key={r.user_id}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">
                      {r.name ?? r.user_id}
                    </div>
                    <div className="truncate text-[10px] text-muted-foreground">
                      {r.email}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div>
                      {r.balance.toLocaleString()} vs{" "}
                      {r.ledger.toLocaleString()}
                    </div>
                    <CoinAmount value={r.difference} className="text-[11px]" />
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7"
                    onClick={() => setWalletUser(r.user_id)}
                  >
                    <Wallet className="size-3.5" /> Open
                  </Button>
                </li>
              ))}
            </ul>
            {mismatchCount > 50 && (
              <p className="mt-2 text-[11px] text-muted-foreground">
                Showing the 50 largest differences.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="py-0">
        <TableToolbar
          searchPlaceholder="Search player or description…"
          searchValue={search}
          onSearchChange={resetPage(setSearch)}
          filters={
            <>
              {userFilter && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-9"
                  onClick={() => resetPage(setUserFilter)(null)}
                >
                  {userFilter.name} ✕
                </Button>
              )}
              <SearchableSelect
                options={TYPE_OPTIONS}
                value={type}
                onChange={resetPage(setType)}
                placeholder="Any type"
                triggerClassName="w-[170px]"
              />
              <SearchableSelect
                options={DIRECTION_OPTIONS}
                value={direction}
                onChange={resetPage(setDirection)}
                placeholder="In & out"
                triggerClassName="w-[120px]"
              />
              <DateRangeFilter value={range} onChange={resetPage(setRange)} />
            </>
          }
          onRefresh={() =>
            Promise.all([refetch(), summary.refetch(), recon.refetch()]).then(
              () => toast.success("Ledger refreshed")
            )
          }
          isRefreshing={isFetching}
        />
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            getRowId={(t) => t.id}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            searchQuery={debounced || undefined}
            onClearSearch={() => setSearch("")}
            empty={{
              title: "No transactions match",
              description: "Try other filters.",
            }}
            pagination={{
              page,
              totalPages: data?.total_pages ?? 1,
              totalElements: data?.total_elements ?? 0,
              pageSize: PAGE_SIZE,
              onPageChange: setPage,
              itemLabel: "transactions",
            }}
          />
        </CardContent>
      </Card>

      <WalletSheet
        userId={walletUser}
        onOpenChange={(o) => !o && setWalletUser(null)}
        canAdjust={canAdjust}
      />
    </div>
  )
}

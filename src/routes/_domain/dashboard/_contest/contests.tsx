import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Coins, Eye, Plus, Users } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can, isSuperRole } from "@/lib/permissions"
import { formatDateTime } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DataTable,
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { SchoolSelect } from "../_school/_components/SchoolSelect"
import { useContestsQuery } from "./_hooks/useContests"
import { ContestDialog } from "./_components/ContestDialog"
import { ContestStatusBadge } from "./_components/ContestStatusBadge"
import type { ContestItem, ContestStatus } from "./_types/contest.types"

type Tab = "ALL" | ContestStatus

export const Route = createFileRoute("/_domain/dashboard/_contest/contests")({
  validateSearch: (s: Record<string, unknown>): { status?: Tab } => ({
    status: [
      "ALL",
      "DRAFT",
      "SCHEDULED",
      "LIVE",
      "ENDED",
      "SETTLED",
      "CANCELLED",
    ].includes(s.status as string)
      ? (s.status as Tab)
      : undefined,
  }),
  beforeLoad: requirePermission("read:contests"),
  component: ContestsPage,
})

const PAGE_SIZE = 10
const TABS: Array<{ value: Tab; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "DRAFT", label: "Drafts" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "LIVE", label: "Live" },
  { value: "ENDED", label: "To settle" },
  { value: "SETTLED", label: "Settled" },
  { value: "CANCELLED", label: "Cancelled" },
]

function ContestsPage() {
  const user = useAuthStore((s) => s.user)
  const isAdmin = isSuperRole(user)
  const canCreate = can(user, "create:contests")
  const navigate = Route.useNavigate()
  const tab = Route.useSearch().status ?? "ALL"

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [schoolId, setSchoolId] = useState("")
  const debounced = useDebouncedValue(search, 350)
  const [dialogOpen, setDialogOpen] = useState(false)

  const { data, isLoading, isFetching, isError, refetch } = useContestsQuery({
    page,
    limit: PAGE_SIZE,
    search: debounced,
    status: tab === "ALL" ? undefined : tab,
    schoolId: schoolId || undefined,
  })

  const columns = useMemo<DataTableColumn<ContestItem>[]>(
    () => [
      {
        id: "contest",
        header: "Contest",
        cell: (c) => (
          <div className="min-w-0">
            <Link
              to="/dashboard/contests/$contestId"
              params={{ contestId: c.id }}
              className="block truncate text-xs font-semibold hover:underline"
            >
              {c.title}
            </Link>
            <div className="truncate text-[10px] text-muted-foreground">
              {c.school ? c.school.name_en : "All schools"}
            </div>
          </div>
        ),
      },
      {
        id: "window",
        header: "Window",
        cell: (c) => (
          <div className="text-[11px] tabular-nums">
            <div>{formatDateTime(c.start_date)}</div>
            <div className="text-muted-foreground">
              → {formatDateTime(c.end_date)}
            </div>
          </div>
        ),
      },
      {
        id: "players",
        header: "Players",
        cell: (c) => (
          <span className="inline-flex items-center gap-1 text-xs tabular-nums">
            <Users className="size-3 text-muted-foreground" aria-hidden />
            {c.completed_count}/{c.participant_count}
            {c.max_participants ? (
              <span className="text-muted-foreground">
                {" "}
                (max {c.max_participants})
              </span>
            ) : null}
          </span>
        ),
      },
      {
        id: "coins",
        header: "Entry / prizes",
        cell: (c) => (
          <span className="inline-flex items-center gap-1 text-xs tabular-nums">
            <Coins className="size-3 text-muted-foreground" aria-hidden />
            {c.entry_fee_coins ? `${c.entry_fee_coins} in` : "Free"} ·{" "}
            {c.total_prize_coins.toLocaleString()} out
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: (c) => <ContestStatusBadge status={c.status} />,
      },
      {
        id: "open",
        header: <span className="sr-only">Open</span>,
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (c) => (
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="size-8"
            title="Open contest"
          >
            <Link
              to="/dashboard/contests/$contestId"
              params={{ contestId: c.id }}
              aria-label={`Open ${c.title}`}
            >
              <Eye className="size-4" />
            </Link>
          </Button>
        ),
      },
    ],
    []
  )

  return (
    <div className="animate-fade-in space-y-4">
      <PageHeader
        title="Contests"
        description="Timed competitions with entry fees and prizes. They go live and end automatically; an admin settles them to pay prizes."
      >
        {canCreate && (
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-1.5 size-4" /> New contest
          </Button>
        )}
      </PageHeader>

      <Tabs
        value={tab}
        onValueChange={(v) => {
          setPage(1)
          navigate({
            search: { status: v === "ALL" ? undefined : (v as Tab) },
            replace: true,
          })
        }}
      >
        <TabsList className="flex-wrap">
          {TABS.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <Card className="py-0">
        <TableToolbar
          searchPlaceholder="Search title or description…"
          searchValue={search}
          onSearchChange={(v) => {
            setSearch(v)
            setPage(1)
          }}
          filters={
            isAdmin ? (
              <SchoolSelect
                value={schoolId}
                onChange={(id) => {
                  setSchoolId(id)
                  setPage(1)
                }}
                placeholder="All schools"
                triggerClassName="w-[200px]"
              />
            ) : undefined
          }
          onRefresh={() =>
            refetch().then(() => toast.success("Contests refreshed"))
          }
          isRefreshing={isFetching}
        />
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            getRowId={(c) => c.id}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            searchQuery={debounced || undefined}
            onClearSearch={() => setSearch("")}
            empty={{
              title: tab === "ENDED" ? "Nothing to settle" : "No contests here",
              description:
                tab === "ALL"
                  ? "Create a draft, then schedule it."
                  : "Try another tab.",
              actionLabel:
                canCreate && tab === "ALL" ? "New contest" : undefined,
              actionIcon: Plus,
              onAction:
                canCreate && tab === "ALL"
                  ? () => setDialogOpen(true)
                  : undefined,
            }}
            pagination={{
              page,
              totalPages: data?.total_pages ?? 1,
              totalElements: data?.total_elements ?? 0,
              pageSize: PAGE_SIZE,
              onPageChange: setPage,
              itemLabel: "contests",
            }}
          />
        </CardContent>
      </Card>

      <ContestDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        contest={null}
      />
    </div>
  )
}

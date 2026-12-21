import { createFileRoute } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Eye, X } from "lucide-react"
import { requireSuperRole } from "@/lib/route-guards"
import { formatDateTime } from "@/lib/datetime"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import {
  DataTable,
  DateRangeFilter,
  SearchableSelect,
  StatusBadge,
  TableToolbar,
  type DataTableColumn,
  type DateRangeValue,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import {
  useAuditFacetsQuery,
  useAuditLogsQuery,
  type AuditLogItem,
} from "./_hooks/useAuditLogs"
import { AuditLogSheet } from "./_components/AuditLogSheet"
import { OPERATIONS } from "./_lib/operations"

export const Route = createFileRoute(
  "/_domain/dashboard/_audit-log/audit-logs"
)({
  // The API only lets admins read the log, whatever permissions a role has.
  beforeLoad: requireSuperRole,
  component: AuditLogsPage,
})

const PAGE_SIZE = 25

function AuditLogsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [tableName, setTableName] = useState("")
  const [operation, setOperation] = useState("")
  const [range, setRange] = useState<DateRangeValue | undefined>()
  const [actor, setActor] = useState<{ id: string; name: string } | null>(null)
  const [record, setRecord] = useState<{ table: string; id: string } | null>(
    null
  )
  const [openId, setOpenId] = useState<string | null>(null)
  const debounced = useDebouncedValue(search, 350)

  const [facetsOpened, setFacetsOpened] = useState(false)
  const facets = useAuditFacetsQuery(facetsOpened)
  const tableOptions = (facets.data?.data.tables ?? []).map((t) => ({
    value: t,
    label: t,
  }))
  const opOptions = (facets.data?.data.operations ?? []).map((o) => ({
    value: o,
    label: OPERATIONS[o]?.label ?? o,
  }))

  const { data, isLoading, isFetching, isError, refetch } = useAuditLogsQuery({
    page,
    limit: PAGE_SIZE,
    search: debounced,
    tableName: record?.table ?? (tableName || undefined),
    rowId: record?.id,
    operation: operation || undefined,
    userId: actor?.id,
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

  const changeSearch = resetPage(setSearch)
  const activeFilterCount = [
    actor,
    record || tableName,
    operation,
    range?.from,
  ].filter(Boolean).length
  const resetFilters = () => {
    setActor(null)
    setRecord(null)
    setTableName("")
    setOperation("")
    setRange(undefined)
    setPage(1)
  }

  const columns = useMemo<DataTableColumn<AuditLogItem>[]>(
    () => [
      {
        id: "when",
        header: "When",
        cell: (a) => (
          <span className="tabular-nums">{formatDateTime(a.created_at)}</span>
        ),
      },
      {
        id: "who",
        header: "Who",
        cell: (a) =>
          a.actor ? (
            <div className="min-w-0">
              <button
                type="button"
                className="max-w-full truncate text-left font-medium hover:underline"
                title="Show only this person"
                onClick={() => {
                  setActor({
                    id: a.actor!.id,
                    name: a.actor!.name ?? a.actor!.id,
                  })
                  setPage(1)
                }}
              >
                {a.actor.name ?? "No name"}
              </button>
              <div className="truncate text-xs text-muted-foreground">
                {a.actor.email}
              </div>
            </div>
          ) : (
            <span className="text-muted-foreground">System</span>
          ),
      },
      {
        id: "what",
        header: "Action",
        cell: (a) => <StatusBadge status={a.operation} map={OPERATIONS} />,
      },
      {
        id: "record",
        header: "Record",
        cell: (a) => (
          <div className="min-w-0">
            <div>{a.table_name}</div>
            <button
              type="button"
              className="max-w-56 truncate font-mono text-xs text-muted-foreground hover:underline"
              title="Show the history of this record"
              onClick={() => {
                setRecord({ table: a.table_name, id: a.row_id })
                setPage(1)
              }}
            >
              {a.row_id}
            </button>
          </div>
        ),
      },
      {
        id: "request",
        header: "Request",
        cell: (a) => (
          <div
            className="max-w-64 truncate font-mono text-xs text-muted-foreground"
            title={a.path ?? ""}
          >
            {a.method} {a.path}
          </div>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: (a) => (
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Open entry ${a.id}`}
              title="Open entry"
              onClick={() => setOpenId(a.id)}
            >
              <Eye />
            </Button>
          </div>
        ),
      },
    ],
    []
  )

  return (
    <>
      <PageHeader
        title="Audit Log"
        description="Who changed what, and when. Entries are written by the API and can't be edited."
      />

      <Card>
        <TableToolbar
          searchPlaceholder="Search person, record ID or path"
          searchValue={search}
          onSearchChange={changeSearch}
          filters={
            <>
              {actor && (
                <Button
                  variant="secondary"
                  title="Show everyone"
                  onClick={() => resetPage(setActor)(null)}
                >
                  <span className="max-w-40 truncate">{actor.name}</span> <X />
                </Button>
              )}
              {record ? (
                <Button
                  variant="secondary"
                  title={`${record.table} ${record.id}: show all records`}
                  onClick={() => resetPage(setRecord)(null)}
                >
                  {record.table} · …{record.id.slice(-6)} <X />
                </Button>
              ) : (
                <SearchableSelect
                  options={tableOptions}
                  isLoading={facets.isLoading}
                  onOpen={() => setFacetsOpened(true)}
                  value={tableName}
                  onChange={resetPage(setTableName)}
                  placeholder="Any table"
                  triggerClassName="w-44"
                />
              )}
              <SearchableSelect
                options={opOptions}
                isLoading={facets.isLoading}
                onOpen={() => setFacetsOpened(true)}
                value={operation}
                onChange={resetPage(setOperation)}
                placeholder="Any action"
                triggerClassName="w-44"
              />
              <DateRangeFilter
                value={range}
                onChange={resetPage(setRange)}
                placeholder="Any date"
              />
            </>
          }
          activeFilterCount={activeFilterCount}
          onResetFilters={resetFilters}
          onRefresh={() =>
            Promise.all([refetch(), facetsOpened && facets.refetch()]).then(
              () => toast.success("Audit log refreshed")
            )
          }
          isRefreshing={isFetching}
        />
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(a) => a.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          searchQuery={debounced || undefined}
          onClearSearch={() => changeSearch("")}
          isFiltered={activeFilterCount > 0}
          onResetFilters={resetFilters}
          empty={{
            title: "No entries yet",
            description: "Changes made in the dashboard appear here.",
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "entries",
          }}
        />
      </Card>

      <AuditLogSheet id={openId} onOpenChange={(o) => !o && setOpenId(null)} />
    </>
  )
}

import { createFileRoute } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Eye } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { formatDateTime } from "@/lib/datetime"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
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
  useAuditFacetsQuery,
  useAuditLogsQuery,
  type AuditLogItem,
} from "./_hooks/useAuditLogs"
import { AuditLogSheet } from "./_components/AuditLogSheet"

export const Route = createFileRoute(
  "/_domain/dashboard/_audit-log/audit-logs"
)({
  beforeLoad: requirePermission("read:auditlogs"),
  component: AuditLogsPage,
})

const PAGE_SIZE = 25
const opVariant = (
  op: string
): "destructive" | "success" | "warning" | "secondary" =>
  /DELETE|REJECT|CANCEL/.test(op)
    ? "destructive"
    : /INSERT|APPROVE|REGISTER|PUBLISH|SETTLE/.test(op)
      ? "success"
      : /UPDATE|ADJUST/.test(op)
        ? "warning"
        : "secondary"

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

  const facets = useAuditFacetsQuery()
  const tableOptions = (facets.data?.data.tables ?? []).map((t) => ({
    value: t,
    label: t,
  }))
  const opOptions = (facets.data?.data.operations ?? []).map((o) => ({
    value: o,
    label: o,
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

  const columns = useMemo<DataTableColumn<AuditLogItem>[]>(
    () => [
      {
        id: "when",
        header: "When",
        cell: (a) => (
          <span className="text-xs whitespace-nowrap tabular-nums">
            {formatDateTime(a.created_at)}
          </span>
        ),
      },
      {
        id: "who",
        header: "Who",
        cell: (a) =>
          a.actor ? (
            <div className="min-w-0 text-xs">
              <button
                type="button"
                className="truncate text-left font-medium hover:underline"
                title="Only this person"
                onClick={() => {
                  setActor({
                    id: a.actor!.id,
                    name: a.actor!.name ?? a.actor!.id,
                  })
                  setPage(1)
                }}
              >
                {a.actor.name ?? "—"}
              </button>
              <div className="truncate text-[10px] text-muted-foreground">
                {a.actor.email}
              </div>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">System</span>
          ),
      },
      {
        id: "what",
        header: "Action",
        cell: (a) => (
          <Badge variant={opVariant(a.operation)} className="text-[10px]">
            {a.operation}
          </Badge>
        ),
      },
      {
        id: "record",
        header: "Record",
        cell: (a) => (
          <div className="min-w-0 text-xs">
            <div>{a.table_name}</div>
            <button
              type="button"
              className="max-w-[200px] truncate font-mono text-[10px] text-muted-foreground hover:underline"
              title="History of this record"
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
            className="max-w-[260px] truncate font-mono text-[10px] text-muted-foreground"
            title={a.path ?? ""}
          >
            {a.method} {a.path}
          </div>
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (a) => (
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            title="Details"
            onClick={() => setOpenId(a.id)}
          >
            <Eye className="size-4" />
            <span className="sr-only">Open entry {a.id}</span>
          </Button>
        ),
      },
    ],
    []
  )

  return (
    <div className="animate-fade-in space-y-5">
      <PageHeader
        title="Audit Log"
        description="Who changed what, and when. Entries are written by the API and can't be edited."
      />

      <Card className="py-0">
        <TableToolbar
          searchPlaceholder="Search person, record id or path…"
          searchValue={search}
          onSearchChange={resetPage(setSearch)}
          filters={
            <>
              {actor && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-9"
                  onClick={() => resetPage(setActor)(null)}
                >
                  {actor.name} ✕
                </Button>
              )}
              {record ? (
                <Button
                  variant="secondary"
                  size="sm"
                  className="h-9"
                  onClick={() => resetPage(setRecord)(null)}
                >
                  {record.table} · {record.id.slice(0, 10)}… ✕
                </Button>
              ) : (
                <SearchableSelect
                  options={tableOptions}
                  value={tableName}
                  onChange={resetPage(setTableName)}
                  placeholder="Any table"
                  triggerClassName="w-[170px]"
                />
              )}
              <SearchableSelect
                options={opOptions}
                value={operation}
                onChange={resetPage(setOperation)}
                placeholder="Any action"
                triggerClassName="w-[170px]"
              />
              <DateRangeFilter value={range} onChange={resetPage(setRange)} />
            </>
          }
          onRefresh={() =>
            Promise.all([refetch(), facets.refetch()]).then(() =>
              toast.success("Audit log refreshed")
            )
          }
          isRefreshing={isFetching}
        />
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            getRowId={(a) => a.id}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            searchQuery={debounced || undefined}
            onClearSearch={() => setSearch("")}
            empty={{
              title: "No entries match",
              description: "Try other filters.",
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
        </CardContent>
      </Card>

      <AuditLogSheet id={openId} onOpenChange={(o) => !o && setOpenId(null)} />
    </div>
  )
}

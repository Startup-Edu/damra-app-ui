import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Eye, Plus } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can, isSuperRole } from "@/lib/permissions"
import { formatDateTime } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { ActionButton } from "@/components/ui/action-button"
import {
  ConfirmationModal,
  DataTable,
  DateRangeFilter,
  SearchableSelect,
  TableToolbar,
  type DataTableColumn,
  type DateRangeValue,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { SchoolSelect } from "../_school/_components/SchoolSelect"
import { useDeleteExamMutation, useExamsQuery } from "./_hooks/useExams"
import { ExamDialog } from "./_components/ExamDialog"
import { ExamStatusBadge } from "./_components/ExamStatusBadge"
import {
  EXAM_STATUSES,
  EXAM_STATUS_LABEL,
  type ExamItem,
  type ExamStatus,
} from "./_types/exam.types"

export const Route = createFileRoute("/_domain/dashboard/_exam/exams")({
  beforeLoad: requirePermission("read:exams"),
  component: ExamsPage,
})

const PAGE_SIZE = 10
const STATUS_OPTIONS = EXAM_STATUSES.map((s) => ({
  value: s,
  label: EXAM_STATUS_LABEL[s],
}))

function ExamsPage() {
  const user = useAuthStore((s) => s.user)
  const isAdmin = isSuperRole(user)
  const canCreate = can(user, "create:exams")
  const canUpdate = can(user, "update:exams")
  const canDelete = can(user, "delete:exams")

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [schoolId, setSchoolId] = useState("")
  const [range, setRange] = useState<DateRangeValue | undefined>()
  const debounced = useDebouncedValue(search, 350)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<ExamItem | null>(null)
  const [toDelete, setToDelete] = useState<ExamItem | null>(null)

  const { data, isLoading, isFetching, isError, refetch } = useExamsQuery({
    page,
    limit: PAGE_SIZE,
    search: debounced,
    status: (status || undefined) as ExamStatus | undefined,
    schoolId: schoolId || undefined,
    from: range?.from?.toISOString(),
    to: range?.to
      ? new Date(range.to.getTime() + 86_399_999).toISOString()
      : undefined,
  })
  const del = useDeleteExamMutation()

  const activeFilterCount = [status, schoolId, range?.from].filter(
    Boolean
  ).length
  const resetFilters = () => {
    setStatus("")
    setSchoolId("")
    setRange(undefined)
    setPage(1)
  }
  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const columns = useMemo<DataTableColumn<ExamItem>[]>(
    () => [
      {
        id: "exam",
        header: "Exam",
        cell: (e) => (
          <div className="min-w-0">
            <Link
              to="/dashboard/exams/$examId"
              params={{ examId: e.id }}
              className="block truncate font-medium hover:underline"
            >
              {e.title}
            </Link>
            <div className="truncate text-xs text-muted-foreground">
              {e.school ? e.school.name_en : "All schools"}
              {e.exam_code ? ` · Code ${e.exam_code}` : ""}
            </div>
          </div>
        ),
      },
      {
        id: "start",
        header: "Starts",
        cell: (e) => (
          <span className="tabular-nums">{formatDateTime(e.start_time)}</span>
        ),
      },
      {
        id: "players",
        header: "Players",
        align: "right",
        cell: (e) => (
          <span className="tabular-nums">
            {e.completed_count}/{e.registration_count}
            {e.max_participants ? (
              <span className="text-muted-foreground">
                {" "}
                (max {e.max_participants})
              </span>
            ) : null}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: (e) => (
          <div className="flex flex-col items-start gap-1">
            <ExamStatusBadge status={e.status} />
            {e.results_published && (
              <span className="text-xs text-muted-foreground">
                Results published
              </span>
            )}
          </div>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: (e) => (
          <div className="flex justify-end gap-1">
            <Button
              asChild
              variant="ghost"
              size="icon-sm"
              aria-label={`Open ${e.title}`}
              title="Open exam"
            >
              <Link to="/dashboard/exams/$examId" params={{ examId: e.id }}>
                <Eye />
              </Link>
            </Button>
            {canUpdate && (
              <ActionButton
                actionType="edit"
                tooltip="Edit exam"
                onClick={() => {
                  setEditing(e)
                  setDialogOpen(true)
                }}
              />
            )}
            {canDelete && e.registration_count === 0 && (
              <ActionButton
                actionType="delete"
                tooltip="Delete exam"
                onClick={() => setToDelete(e)}
              />
            )}
          </div>
        ),
      },
    ],
    [canUpdate, canDelete]
  )

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  return (
    <>
      <PageHeader
        title="Exams"
        description={
          isAdmin
            ? "Scheduled exams students take in the mobile app. Review registrations, publish ranked results and export them."
            : "Your school's exams. Students take them in the mobile app."
        }
      >
        {canCreate && (
          <Button onClick={openCreate}>
            <Plus /> New exam
          </Button>
        )}
      </PageHeader>

      <Card>
        <TableToolbar
          searchPlaceholder="Search title, description or exam code"
          searchValue={search}
          onSearchChange={changeSearch}
          filters={
            <>
              <SearchableSelect
                options={STATUS_OPTIONS}
                value={status}
                onChange={(v) => {
                  setStatus(v)
                  setPage(1)
                }}
                placeholder="Any status"
                triggerClassName="w-44"
              />
              <DateRangeFilter
                value={range}
                onChange={(v) => {
                  setRange(v)
                  setPage(1)
                }}
              />
              {isAdmin && (
                <SchoolSelect
                  value={schoolId}
                  onChange={(id) => {
                    setSchoolId(id)
                    setPage(1)
                  }}
                  placeholder="All schools"
                  triggerClassName="w-52"
                />
              )}
            </>
          }
          activeFilterCount={activeFilterCount}
          onResetFilters={resetFilters}
          onRefresh={() =>
            refetch().then(() => toast.success("Exams refreshed"))
          }
          isRefreshing={isFetching}
        />
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(e) => e.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          searchQuery={debounced || undefined}
          onClearSearch={() => changeSearch("")}
          isFiltered={activeFilterCount > 0}
          onResetFilters={resetFilters}
          empty={{
            title: "No exams yet",
            description: "Create an exam and open registration for students.",
            actionLabel: canCreate ? "New exam" : undefined,
            onAction: canCreate ? openCreate : undefined,
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "exams",
          }}
        />
      </Card>

      <ExamDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        exam={editing}
      />

      <ConfirmationModal
        variant="destructive"
        title="Delete this exam?"
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        description={
          <>
            Delete{" "}
            <span className="font-medium text-foreground">
              {toDelete?.title}
            </span>
            ? This is only possible while nobody has registered.
          </>
        }
        onConfirm={() =>
          toDelete &&
          del.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })
        }
        isPending={del.isPending}
        confirmText="Delete exam"
      />
    </>
  )
}

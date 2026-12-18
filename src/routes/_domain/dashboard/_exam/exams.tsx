import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Eye, Plus, Users } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can, isSuperRole } from "@/lib/permissions"
import { formatDateTime } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
  const filtered = !!(status || schoolId || range?.from)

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
              className="block truncate text-xs font-semibold hover:underline"
            >
              {e.title}
            </Link>
            <div className="truncate text-[10px] text-muted-foreground">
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
          <span className="text-xs tabular-nums">
            {formatDateTime(e.start_time)}
          </span>
        ),
      },
      {
        id: "players",
        header: "Players",
        cell: (e) => (
          <span className="inline-flex items-center gap-1 text-xs tabular-nums">
            <Users className="size-3 text-muted-foreground" aria-hidden />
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
              <span className="text-[10px] text-muted-foreground">
                Results published
              </span>
            )}
          </div>
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headClassName: "w-[130px] text-right",
        cellClassName: "text-right",
        cell: (e) => (
          <div className="flex justify-end gap-1">
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="size-8"
              title="Open exam"
            >
              <Link
                to="/dashboard/exams/$examId"
                params={{ examId: e.id }}
                aria-label={`Open ${e.title}`}
              >
                <Eye className="size-4" />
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
    <div className="animate-fade-in">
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
            <Plus className="mr-1.5 size-4" /> New exam
          </Button>
        )}
      </PageHeader>

      <Card className="py-0">
        <TableToolbar
          searchPlaceholder="Search title, description or exam code…"
          searchValue={search}
          onSearchChange={(v) => {
            setSearch(v)
            setPage(1)
          }}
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
                triggerClassName="w-[170px]"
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
                  triggerClassName="w-[200px]"
                />
              )}
            </>
          }
          onRefresh={() =>
            refetch().then(() => toast.success("Exams refreshed"))
          }
          isRefreshing={isFetching}
        />
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            getRowId={(e) => e.id}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            searchQuery={debounced || undefined}
            onClearSearch={() => setSearch("")}
            empty={{
              title: filtered ? "No exams match these filters" : "No exams yet",
              description: filtered
                ? "Try another status, date range or school."
                : "Create an exam and open registration for students.",
              actionLabel: canCreate && !filtered ? "New exam" : undefined,
              actionIcon: Plus,
              onAction: canCreate && !filtered ? openCreate : undefined,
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
        </CardContent>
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
            Delete <span className="font-semibold">“{toDelete?.title}”</span>?
            This is only possible while nobody has registered.
          </>
        }
        onConfirm={() =>
          toDelete &&
          del.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })
        }
        isPending={del.isPending}
        confirmText="Delete exam"
      />
    </div>
  )
}

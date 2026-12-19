import { createFileRoute } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Check, MailWarning, X } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ConfirmationModal,
  DataTable,
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { SchoolSelect } from "../_school/_components/SchoolSelect"
import {
  useApproveTeacherMutation,
  useTeacherApplicationStatsQuery,
  useTeacherApplicationsQuery,
} from "./_hooks/useTeacherApplications"
import { RejectTeacherDialog } from "./_components/RejectTeacherDialog"
import type {
  ApprovalStatus,
  TeacherApplication,
} from "./_types/teacherApplication.types"

type Search = { status?: ApprovalStatus | "ALL" }

export const Route = createFileRoute(
  "/_domain/dashboard/_teacher-application/teacher-applications"
)({
  validateSearch: (s: Record<string, unknown>): Search => ({
    status: ["PENDING", "APPROVED", "REJECTED", "ALL"].includes(
      s.status as string
    )
      ? (s.status as Search["status"])
      : undefined,
  }),
  beforeLoad: requirePermission("read:teacher_applications"),
  component: TeacherApplicationsPage,
})

const PAGE_SIZE = 10
const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
})

const STATUS_BADGE: Record<ApprovalStatus, React.ReactNode> = {
  PENDING: (
    <Badge className="border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300">
      Pending
    </Badge>
  ),
  APPROVED: <Badge variant="success">Approved</Badge>,
  REJECTED: <Badge variant="destructive">Rejected</Badge>,
}

function TeacherApplicationsPage() {
  const user = useAuthStore((s) => s.user)
  const canDecide = can(user, "update:teacher_applications")
  const navigate = Route.useNavigate()
  const status = Route.useSearch().status ?? "PENDING"

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [schoolId, setSchoolId] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)
  const [toApprove, setToApprove] = useState<TeacherApplication | null>(null)
  const [toReject, setToReject] = useState<TeacherApplication | null>(null)

  const { data, isLoading, isFetching, isError, refetch } =
    useTeacherApplicationsQuery({
      page,
      limit: PAGE_SIZE,
      status: status === "ALL" ? undefined : status,
      search: debouncedSearch,
      schoolId: schoolId || undefined,
    })
  const stats = useTeacherApplicationStatsQuery().data?.data
  const approve = useApproveTeacherMutation()
  const rows = data?.data ?? []

  const columns = useMemo<DataTableColumn<TeacherApplication>[]>(
    () => [
      {
        id: "teacher",
        header: "Teacher",
        cell: (t) => (
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold">{t.name}</div>
            <div className="flex items-center gap-1 truncate text-[11px] text-muted-foreground">
              {t.email}
              {!t.email_verified && (
                <span
                  title="Email not verified yet"
                  className="inline-flex items-center gap-0.5 text-amber-600"
                >
                  <MailWarning className="size-3" aria-hidden />
                  <span className="text-[10px]">unverified</span>
                </span>
              )}
            </div>
          </div>
        ),
      },
      {
        id: "school",
        header: "School",
        cell: (t) =>
          t.school ? (
            <div className="min-w-0 text-xs">
              <div className="truncate">{t.school.name_en}</div>
              {t.school.province && (
                <div className="text-[10px] text-muted-foreground">
                  {t.school.province}
                </div>
              )}
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "applied",
        header: "Applied",
        cell: (t) => (
          <span className="text-xs tabular-nums">
            {dateFmt.format(new Date(t.created_at))}
          </span>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: (t) => (
          <div className="space-y-1">
            {STATUS_BADGE[t.approval_status]}
            {t.approval_status === "REJECTED" && t.rejection_reason && (
              <div
                className="max-w-55 truncate text-[10px] text-muted-foreground"
                title={t.rejection_reason}
              >
                {t.rejection_reason}
              </div>
            )}
          </div>
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (t) =>
          canDecide ? (
            <div className="flex justify-end gap-1.5">
              {t.approval_status !== "APPROVED" && (
                <Button
                  size="sm"
                  className="h-7"
                  onClick={() => setToApprove(t)}
                >
                  <Check className="mr-1 size-3.5" /> Approve
                </Button>
              )}
              {t.approval_status !== "REJECTED" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7"
                  onClick={() => setToReject(t)}
                >
                  <X className="mr-1 size-3.5" />{" "}
                  {t.approval_status === "APPROVED" ? "Revoke" : "Reject"}
                </Button>
              )}
            </div>
          ) : null,
      },
    ],
    [canDecide]
  )

  const setStatus = (next: string) => {
    setPage(1)
    navigate({ search: { status: next as Search["status"] }, replace: true })
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Teacher Applications"
        description="Teachers who signed up on the dashboard. Approve them before they can sign in."
      />

      <Tabs value={status} onValueChange={setStatus} className="mb-4">
        <TabsList>
          <TabsTrigger value="PENDING">
            Pending{stats ? ` (${stats.pending})` : ""}
          </TabsTrigger>
          <TabsTrigger value="APPROVED">
            Approved{stats ? ` (${stats.approved})` : ""}
          </TabsTrigger>
          <TabsTrigger value="REJECTED">
            Rejected{stats ? ` (${stats.rejected})` : ""}
          </TabsTrigger>
          <TabsTrigger value="ALL">All</TabsTrigger>
        </TabsList>
      </Tabs>

      {status === "PENDING" && stats && stats.pending_unverified > 0 && (
        <p className="mb-3 text-xs text-muted-foreground">
          {stats.pending_unverified} pending teacher
          {stats.pending_unverified > 1 ? "s have" : " has"} not verified their
          email yet. You can approve them now; they still need to verify before
          signing in.
        </p>
      )}

      <Card className="py-0">
        <TableToolbar
          searchPlaceholder="Search by name, email or school…"
          searchValue={search}
          onSearchChange={(v) => {
            setSearch(v)
            setPage(1)
          }}
          filters={
            <SchoolSelect
              value={schoolId}
              onChange={(id) => {
                setSchoolId(id)
                setPage(1)
              }}
              placeholder="All schools"
              triggerClassName="w-[220px]"
            />
          }
          onRefresh={() =>
            refetch().then(() => toast.success("Applications refreshed"))
          }
          isRefreshing={isFetching}
        />
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            rows={rows}
            getRowId={(t) => t.id}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            searchQuery={debouncedSearch || undefined}
            onClearSearch={() => setSearch("")}
            empty={{
              title:
                status === "PENDING"
                  ? "No applications waiting"
                  : "No teachers here yet",
              description:
                status === "PENDING"
                  ? "New teacher sign-ups will appear here for review."
                  : "Try another tab or clear the school filter.",
            }}
            pagination={{
              page,
              totalPages: data?.total_pages ?? 1,
              totalElements: data?.total_elements ?? 0,
              pageSize: PAGE_SIZE,
              onPageChange: setPage,
              itemLabel: "teachers",
            }}
          />
        </CardContent>
      </Card>

      <ConfirmationModal
        open={!!toApprove}
        onOpenChange={(o) => !o && setToApprove(null)}
        title="Approve teacher"
        variant="info"
        description={
          <>
            <span className="font-semibold">{toApprove?.name}</span> (
            {toApprove?.email}) will be able to sign in as a teacher at{" "}
            <span className="font-semibold">
              {toApprove?.school?.name_en ?? "their school"}
            </span>
            . We'll email them.
          </>
        }
        confirmText="Approve"
        isPending={approve.isPending}
        onConfirm={() =>
          toApprove &&
          approve.mutate(toApprove.id, { onSuccess: () => setToApprove(null) })
        }
      />

      <RejectTeacherDialog
        application={toReject}
        onOpenChange={(o) => !o && setToReject(null)}
      />
    </div>
  )
}

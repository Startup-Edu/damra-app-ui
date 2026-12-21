import { createFileRoute } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { Check, Image as ImageIcon, X } from "lucide-react"
import { toast } from "sonner"
import { requirePermission } from "@/lib/route-guards"
import { formatDateTime } from "@/lib/datetime"
import { ActionButton } from "@/components/ui/action-button"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DataTable,
  DateRangeFilter,
  SearchableSelect,
  StatusBadge,
  TableToolbar,
  type DataTableColumn,
  type DateRangeValue,
  type StatusMap,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import {
  useApproveVerificationMutation,
  useRejectVerificationMutation,
  useStudentVerificationsQuery,
  useStudentVerificationStatsQuery,
} from "./_hooks/useStudentVerification"
import { useGradesQuery } from "../_grade/_hooks/useGrade"
import type {
  StudentVerificationItem,
  StudentVerificationStatus,
} from "./_types/studentVerification.types"
import { ApproveVerificationModal } from "./_components/ApproveVerificationModal"
import { RejectVerificationModal } from "./_components/RejectVerificationModal"
import { StudentIdCardLightbox } from "./_components/StudentIdCardLightbox"

export const Route = createFileRoute(
  "/_domain/dashboard/_student-verification/student-verification"
)({
  beforeLoad: requirePermission("read:student_verifications"),
  component: StudentVerificationPage,
})

const PAGE_SIZE = 10

const STATUS: StatusMap<StudentVerificationStatus> = {
  PENDING: { label: "Pending review", variant: "warning" },
  APPROVED: { label: "Approved", variant: "success" },
  REJECTED: { label: "Rejected", variant: "destructive" },
}

const gradeName = (item: StudentVerificationItem) =>
  item.grade?.name_en || item.grade?.name_kh

function StudentVerificationPage() {
  const [page, setPage] = useState(1)
  const [statusTab, setStatusTab] = useState("ALL")
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)
  const [gradeId, setGradeId] = useState("")
  const [dateRange, setDateRange] = useState<DateRangeValue | undefined>()

  // Each dialog keeps its item while it closes, so the text doesn't vanish.
  const [item, setItem] = useState<StudentVerificationItem | null>(null)
  const [dialog, setDialog] = useState<"preview" | "approve" | "reject" | null>(
    null
  )
  const closeDialog = () => setDialog(null)

  const { data: statsData } = useStudentVerificationStatsQuery()
  const stats = statsData?.data
  const [gradesOpened, setGradesOpened] = useState(false)
  const grades = useGradesQuery(1, 100, "", gradesOpened)
  const gradeOptions = (grades.data?.data ?? []).map((g) => ({
    value: g.id,
    label: g.name_en,
    description: g.name_kh,
  }))

  const { data, isLoading, isFetching, isError, refetch } =
    useStudentVerificationsQuery({
      page,
      limit: PAGE_SIZE,
      status: statusTab,
      search: debouncedSearch,
      gradeId: gradeId || undefined,
      startDate: dateRange?.startDate,
      endDate: dateRange?.endDate,
    })
  const approveMutation = useApproveVerificationMutation()
  const rejectMutation = useRejectVerificationMutation()

  const activeFilterCount = [gradeId, dateRange].filter(Boolean).length
  const resetFilters = () => {
    setGradeId("")
    setDateRange(undefined)
    setPage(1)
  }

  const columns = useMemo<DataTableColumn<StudentVerificationItem>[]>(() => {
    const openDialog =
      (name: "preview" | "approve" | "reject", v: StudentVerificationItem) =>
      () => {
        setItem(v)
        setDialog(name)
      }
    return [
      {
        id: "card",
        header: "ID card",
        mobile: "hidden",
        headClassName: "w-20",
        skeleton: <Skeleton className="size-10" />,
        cell: (v) => (
          <button
            type="button"
            onClick={openDialog("preview", v)}
            aria-label={
              v.student_id_card_url
                ? `View ID card of ${v.full_name}`
                : `ID card of ${v.full_name}: photo removed after review`
            }
            title={
              v.student_id_card_url ? undefined : "Photo removed after review"
            }
            className="flex size-10 items-center justify-center overflow-hidden rounded-md bg-muted"
          >
            {v.student_id_card_url ? (
              <img
                src={v.student_id_card_url}
                alt=""
                className="size-full object-cover"
                loading="lazy"
              />
            ) : (
              <ImageIcon aria-hidden className="size-4 text-muted-foreground" />
            )}
          </button>
        ),
      },
      {
        id: "student",
        header: "Student",
        mobile: "title",
        cell: (v) => (
          <>
            <div className="font-medium">{v.full_name}</div>
            {/* The account name only matters when it differs from the card. */}
            <div className="text-xs font-normal text-muted-foreground">
              {[v.user?.name !== v.full_name && v.user?.name, v.user?.email]
                .filter(Boolean)
                .join(" · ") || "Unknown account"}
            </div>
          </>
        ),
      },
      {
        id: "grade",
        header: "Grade",
        cell: (v) => gradeName(v) || "Not set",
      },
      {
        id: "status",
        header: "Status",
        skeleton: <Skeleton className="h-5 w-24 rounded-full" />,
        cellClassName: "max-w-64",
        cell: (v) => (
          <>
            <StatusBadge status={v.status} map={STATUS} />
            {v.status === "REJECTED" && v.reject_reason && (
              <p className="mt-1 text-xs whitespace-normal text-muted-foreground">
                {v.reject_reason}
              </p>
            )}
          </>
        ),
      },
      {
        id: "submitted",
        header: "Submitted",
        cell: (v) => formatDateTime(v.created_at),
      },
      {
        id: "actions",
        header: "Actions",
        skeleton: <Skeleton className="ml-auto h-8 w-24" />,
        cell: (v) => (
          <div className="flex justify-end gap-1">
            {v.status === "PENDING" && (
              <>
                <ActionButton
                  actionType="edit"
                  icon={Check}
                  tooltip="Approve"
                  onClick={openDialog("approve", v)}
                />
                <ActionButton
                  actionType="delete"
                  icon={X}
                  tooltip="Reject"
                  onClick={openDialog("reject", v)}
                />
              </>
            )}
            <ActionButton
              actionType="view"
              tooltip="View ID card"
              onClick={openDialog("preview", v)}
            />
          </div>
        ),
      },
    ]
  }, [])

  return (
    <>
      <PageHeader
        title="Student verification"
        description="Check student ID cards and confirm which grade each student is in."
      />

      <Tabs
        value={statusTab}
        onValueChange={(value) => {
          setStatusTab(value)
          setPage(1)
        }}
        className="mb-4"
      >
        <TabsList aria-label="Status">
          <TabsTrigger value="ALL" count={stats?.total}>
            All
          </TabsTrigger>
          <TabsTrigger value="PENDING" count={stats?.pending}>
            Pending review
          </TabsTrigger>
          <TabsTrigger value="APPROVED" count={stats?.approved}>
            Approved
          </TabsTrigger>
          <TabsTrigger value="REJECTED" count={stats?.rejected}>
            Rejected
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <TableToolbar
          searchPlaceholder="Search name or email"
          searchValue={search}
          onSearchChange={(value) => {
            setSearch(value)
            setPage(1)
          }}
          filters={
            <>
              <SearchableSelect
                options={gradeOptions}
                isLoading={grades.isLoading}
                onOpen={() => setGradesOpened(true)}
                value={gradeId}
                onChange={(value) => {
                  setGradeId(value)
                  setPage(1)
                }}
                sortable="asc"
                placeholder="All grades"
                searchPlaceholder="Search grades"
                triggerClassName="w-40"
              />
              <DateRangeFilter
                value={dateRange}
                onChange={(range) => {
                  setDateRange(range)
                  setPage(1)
                }}
              />
            </>
          }
          activeFilterCount={activeFilterCount}
          onResetFilters={resetFilters}
          onRefresh={() =>
            refetch().then(() =>
              toast.success("Student verifications refreshed")
            )
          }
          isRefreshing={isFetching}
        />
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(v) => v.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          searchQuery={debouncedSearch || undefined}
          onClearSearch={() => {
            setSearch("")
            setPage(1)
          }}
          isFiltered={activeFilterCount > 0}
          onResetFilters={resetFilters}
          empty={
            statusTab === "PENDING"
              ? {
                  title: "Nothing to review",
                  description: "Every ID card has been checked.",
                }
              : {
                  title: "No verification requests",
                  description:
                    "Requests appear here when students upload their ID card.",
                }
          }
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "requests",
          }}
        />
      </Card>

      {item && (
        <StudentIdCardLightbox
          key={item.id}
          open={dialog === "preview"}
          onOpenChange={closeDialog}
          studentName={item.full_name}
          imageUrl={item.student_id_card_url}
          gradeName={gradeName(item)}
        />
      )}
      <ApproveVerificationModal
        open={dialog === "approve"}
        onOpenChange={closeDialog}
        item={item}
        onConfirm={(schoolId) =>
          item &&
          approveMutation.mutate(
            { id: item.id, schoolId },
            { onSuccess: closeDialog }
          )
        }
        isLoading={approveMutation.isPending}
      />
      <RejectVerificationModal
        open={dialog === "reject"}
        onOpenChange={closeDialog}
        item={item}
        onConfirm={(rejectReason) =>
          item &&
          rejectMutation.mutate(
            { id: item.id, data: { rejectReason } },
            { onSuccess: closeDialog }
          )
        }
        isLoading={rejectMutation.isPending}
      />
    </>
  )
}

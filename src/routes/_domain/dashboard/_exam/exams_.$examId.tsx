import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { Copy, Download, EyeOff, Megaphone, Pencil } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { toast } from "sonner"
import { formatDateTime, formatDuration } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RichText } from "@/components/ui/rich-text"
import {
  ConfirmationModal,
  DataTable,
  SearchableSelect,
  StatCard,
  StatGrid,
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import {
  useExamQuery,
  useExamRegistrationsQuery,
  useExamResultsQuery,
  useExamStatsQuery,
  useExamStatusMutation,
  useExportResultsMutation,
  usePublishResultsMutation,
} from "./_hooks/useExams"
import { ExamDialog } from "./_components/ExamDialog"
import { ExamStatusBadge } from "./_components/ExamStatusBadge"
import { ResultDetailSheet } from "./_components/ResultDetailSheet"
import {
  EXAM_STATUSES,
  EXAM_STATUS_LABEL,
  type ExamItem,
  type ExamRegistrationItem,
  type ExamResultItem,
  type ExamStatus,
  type ExamStats,
  type RegistrationStatus,
} from "./_types/exam.types"

type Tab = "overview" | "registrations" | "results"

export const Route = createFileRoute("/_domain/dashboard/_exam/exams_/$examId")(
  {
    validateSearch: (s: Record<string, unknown>): { tab?: Tab } => ({
      tab:
        s.tab === "registrations" || s.tab === "results" || s.tab === "overview"
          ? s.tab
          : undefined,
    }),
    beforeLoad: requirePermission("read:exams"),
    component: ExamDetailPage,
  }
)

const STATUS_OPTIONS = EXAM_STATUSES.map((s) => ({
  value: s,
  label: EXAM_STATUS_LABEL[s],
}))
const REG_STATUS_OPTIONS = [
  { value: "REGISTERED", label: "Registered" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "COMPLETED", label: "Completed" },
]
const num = (v: number | null | undefined, digits = 1) =>
  v === null || v === undefined
    ? "—"
    : Number.isInteger(v)
      ? String(v)
      : v.toFixed(digits)

function ExamDetailPage() {
  const { examId } = Route.useParams()
  const tab = Route.useSearch().tab ?? "overview"
  const navigate = Route.useNavigate()
  const user = useAuthStore((s) => s.user)
  const canUpdate = can(user, "update:exams")

  const { data, isLoading, isError } = useExamQuery(examId)
  const exam = data?.data
  const [editOpen, setEditOpen] = useState(false)
  const [confirmPublish, setConfirmPublish] = useState<
    null | "publish" | "unpublish"
  >(null)
  const [pendingStatus, setPendingStatus] = useState<
    null | "COMPLETED" | "CANCELLED"
  >(null)
  const publish = usePublishResultsMutation()
  const setStatus = useExamStatusMutation()
  const exportCsv = useExportResultsMutation()

  if (isLoading) {
    return (
      <div aria-busy className="space-y-5">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }
  if (isError || !exam) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Exam not found</AlertTitle>
        <AlertDescription>
          It may have been deleted, or it belongs to another school.{" "}
          <Link to="/dashboard/exams" className="underline">
            Back to exams
          </Link>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <>
      <PageHeader
        back={{ to: "/dashboard/exams", label: "Exams" }}
        title={exam.title}
        meta={
          <>
            <ExamStatusBadge status={exam.status} />
            <Badge variant={exam.results_published ? "success" : "neutral"}>
              {exam.results_published ? "Results published" : "Results hidden"}
            </Badge>
            <span>Starts {formatDateTime(exam.start_time)}</span>
            <span>{exam.time_limit_minutes} min</span>
            <span>{exam.questions_count} questions</span>
            <span>{exam.school ? exam.school.name_en : "All schools"}</span>
          </>
        }
      >
        {canUpdate && (
          <>
            <SearchableSelect
              options={STATUS_OPTIONS}
              value={exam.status}
              onChange={(v) => {
                if (!v || v === exam.status) return
                if (v === "COMPLETED" || v === "CANCELLED") setPendingStatus(v)
                else setStatus.mutate({ id: exam.id, status: v as ExamStatus })
              }}
              clearable={false}
              disabled={setStatus.isPending}
              aria-label="Exam status"
              triggerClassName="w-44"
            />
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Pencil /> Edit
            </Button>
          </>
        )}
        <Button
          variant="secondary"
          onClick={() => exportCsv.mutate(exam.id)}
          loading={exportCsv.isPending}
          disabled={exam.completed_count === 0}
        >
          <Download /> Export CSV
        </Button>
        {canUpdate &&
          (exam.results_published ? (
            <Button
              variant="secondary"
              onClick={() => setConfirmPublish("unpublish")}
            >
              <EyeOff /> Unpublish
            </Button>
          ) : (
            <Button
              onClick={() => setConfirmPublish("publish")}
              disabled={exam.status !== "COMPLETED"}
            >
              <Megaphone /> Publish results
            </Button>
          ))}
      </PageHeader>

      {exam.exam_code &&
        exam.status !== "COMPLETED" &&
        exam.status !== "CANCELLED" && <ExamCodeCard exam={exam} />}

      <Tabs
        value={tab}
        onValueChange={(t) =>
          navigate({ search: { tab: t as Tab }, replace: true })
        }
      >
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="registrations" count={exam.registration_count}>
            Registrations
          </TabsTrigger>
          <TabsTrigger value="results" count={exam.completed_count}>
            Results
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <OverviewTab examId={exam.id} />
        </TabsContent>
        <TabsContent value="registrations">
          <RegistrationsTab examId={exam.id} />
        </TabsContent>
        <TabsContent value="results">
          <ResultsTab exam={exam} />
        </TabsContent>
      </Tabs>

      <ExamDialog open={editOpen} onOpenChange={setEditOpen} exam={exam} />

      <ConfirmationModal
        open={!!confirmPublish}
        onOpenChange={(o) => !o && setConfirmPublish(null)}
        title={
          confirmPublish === "publish" ? "Publish results?" : "Hide results?"
        }
        variant={confirmPublish === "publish" ? "info" : "warning"}
        description={
          confirmPublish === "publish"
            ? `Ranks are fixed now and ${exam.completed_count === 1 ? "1 player" : `${exam.completed_count} players`} will see their score and rank in the app.`
            : "Players will no longer see their score or rank until you publish again."
        }
        confirmText={confirmPublish === "publish" ? "Publish" : "Unpublish"}
        isPending={publish.isPending}
        onConfirm={() =>
          publish.mutate(
            { id: exam.id, publish: confirmPublish === "publish" },
            { onSuccess: () => setConfirmPublish(null) }
          )
        }
      />

      <ConfirmationModal
        open={!!pendingStatus}
        onOpenChange={(o) => !o && setPendingStatus(null)}
        title={
          pendingStatus === "COMPLETED"
            ? "Mark exam as completed?"
            : "Cancel this exam?"
        }
        variant={pendingStatus === "COMPLETED" ? "info" : "destructive"}
        description={
          pendingStatus === "COMPLETED"
            ? "This ends the exam for everyone now. Unfinished answers are scored as they are, and you can publish the results next."
            : "Students will see this exam as cancelled and won't be able to take it."
        }
        confirmText={
          pendingStatus === "COMPLETED" ? "Mark completed" : "Cancel exam"
        }
        isPending={setStatus.isPending}
        onConfirm={() =>
          pendingStatus &&
          setStatus.mutate(
            { id: exam.id, status: pendingStatus },
            { onSuccess: () => setPendingStatus(null) }
          )
        }
      />
    </>
  )
}

function ExamCodeCard({ exam }: { exam: ExamItem }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exam.exam_code!)
      toast.success("Exam code copied")
    } catch {
      toast.error("Couldn't copy. Select the code and copy it yourself.")
    }
  }
  return (
    <Card className="mb-6">
      <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div>
          <p className="text-sm text-muted-foreground">Exam code</p>
          <p className="font-mono text-2xl font-semibold tracking-widest select-all">
            {exam.exam_code}
          </p>
        </div>
        <p className="min-w-60 flex-1 text-sm text-muted-foreground">
          Give this code to your students. They enter it under Compete in the
          student app and type their name.{" "}
          {exam.status === "IN_PROGRESS"
            ? "The exam ends by itself when the time is up."
            : "The exam starts and ends by itself, at the start time and after the time limit."}
        </p>
        <Button variant="secondary" onClick={copy}>
          <Copy /> Copy code
        </Button>
      </CardContent>
    </Card>
  )
}

// ------------------------------------------------------------------ overview

function OverviewTab({ examId }: { examId: string }) {
  const { data, isLoading } = useExamStatsQuery(examId)
  const s: ExamStats | undefined = data?.data
  if (isLoading || !s) {
    return (
      <StatGrid>
        {[
          "Registered",
          "Completed",
          "Average score",
          "Median score",
          "Average time",
        ].map((label) => (
          <StatCard key={label} label={label} value="" loading />
        ))}
      </StatGrid>
    )
  }
  return (
    <div className="space-y-4">
      <StatGrid>
        <StatCard
          label="Registered"
          value={s.registrations}
          hint={`${s.identity_verified} identity-verified`}
        />
        <StatCard
          label="Completed"
          value={s.by_status.completed}
          hint={
            s.completion_rate === null
              ? undefined
              : `${num(s.completion_rate)}% completion`
          }
        />
        <StatCard
          label="Average score"
          value={`${num(s.average_score)} / ${s.total_questions}`}
        />
        <StatCard
          label="Median score"
          value={`${num(s.median_score)} / ${s.total_questions}`}
          hint={`Best ${num(s.highest_score)}`}
        />
        <StatCard
          label="Average time"
          value={formatDuration(s.average_time_ms)}
        />
      </StatGrid>

      <Card>
        <CardHeader>
          <CardTitle>Correct answers per question</CardTitle>
          <CardDescription>
            Share of players who answered each question correctly. Low bars are
            the hardest questions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {s.questions.length === 0 ? (
            <p className="text-muted-foreground">
              Answers appear here once the exam has started.
            </p>
          ) : (
            <ol className="space-y-4">
              {s.questions.map((q) => {
                const rate = q.correct_rate ?? 0
                return (
                  <li
                    key={q.question_id}
                    className="grid grid-cols-[2rem_1fr_3.5rem] gap-x-3"
                    title={`Q${q.index}: ${q.correct} of ${q.answered} correct`}
                  >
                    <span className="text-muted-foreground tabular-nums">
                      Q{q.index}
                    </span>
                    <div className="min-w-0 space-y-1.5">
                      <p className="line-clamp-2">
                        <RichText
                          inline
                          text={q.question_text_en ?? "Question removed"}
                        />
                      </p>
                      <div
                        className="h-2 w-full rounded-full bg-secondary"
                        role="meter"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={q.correct_rate ?? undefined}
                        aria-label={`Question ${q.index} correct rate`}
                      >
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${rate}%`,
                            background: "var(--viz-1)",
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-right font-medium tabular-nums">
                      {q.correct_rate === null
                        ? "—"
                        : `${num(q.correct_rate)}%`}
                    </span>
                  </li>
                )
              })}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ------------------------------------------------------------- registrations

const REG_LABEL: Record<RegistrationStatus, string> = {
  REGISTERED: "Registered",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
}

function RegistrationsTab({ examId }: { examId: string }) {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState("")
  const [search, setSearch] = useState("")
  const debounced = useDebouncedValue(search, 350)
  const { data, isLoading, isFetching, isError, refetch } =
    useExamRegistrationsQuery(examId, {
      page,
      limit: 20,
      status: (status || undefined) as RegistrationStatus | undefined,
      search: debounced || undefined,
    })

  const resetFilters = () => {
    setStatus("")
    setPage(1)
  }

  const columns = useMemo<DataTableColumn<ExamRegistrationItem>[]>(
    () => [
      {
        id: "player",
        header: "Player",
        cell: (r) => (
          <>
            <div className="font-medium">
              {r.full_name || r.user.name || "—"}
            </div>
            <div className="text-xs font-normal text-muted-foreground">
              {r.user.email}
            </div>
          </>
        ),
      },
      {
        id: "school",
        header: "School",
        cell: (r) => r.school_name || "—",
      },
      {
        id: "identity",
        header: "Identity",
        cell: (r) => (r.identity_verified ? "Verified" : "Not verified"),
      },
      {
        id: "progress",
        header: "Progress",
        cell: (r) => (
          <>
            <div>{REG_LABEL[r.status]}</div>
            <div className="text-xs text-muted-foreground tabular-nums">
              {r.answered_count} answered
              {r.score !== null ? ` · score ${r.score}` : ""}
            </div>
          </>
        ),
      },
      {
        id: "registered",
        header: "Registered",
        cell: (r) => formatDateTime(r.registered_at),
      },
    ],
    []
  )

  return (
    <Card>
      <TableToolbar
        searchPlaceholder="Search name, email or school"
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v)
          setPage(1)
        }}
        filters={
          <SearchableSelect
            options={REG_STATUS_OPTIONS}
            value={status}
            onChange={(v) => {
              setStatus(v)
              setPage(1)
            }}
            placeholder="Any progress"
            triggerClassName="w-40"
          />
        }
        activeFilterCount={status ? 1 : 0}
        onResetFilters={resetFilters}
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />
      <DataTable
        columns={columns}
        rows={data?.data ?? []}
        getRowId={(r) => r.id}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        searchQuery={debounced || undefined}
        onClearSearch={() => setSearch("")}
        isFiltered={!!status}
        onResetFilters={resetFilters}
        empty={{
          title: "No registrations yet",
          description:
            "Students appear here when they join with the exam code.",
        }}
        pagination={{
          page,
          totalPages: data?.total_pages ?? 1,
          totalElements: data?.total_elements ?? 0,
          pageSize: 20,
          onPageChange: setPage,
          itemLabel: "registrations",
        }}
      />
    </Card>
  )
}

// ------------------------------------------------------------------- results

function ResultsTab({ exam }: { exam: ExamItem }) {
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<string | null>(null)
  const { data, isLoading, isError, refetch } = useExamResultsQuery(exam.id, {
    page,
    limit: 50,
  })

  const columns = useMemo<DataTableColumn<ExamResultItem>[]>(
    () => [
      {
        id: "rank",
        header: "Rank",
        headClassName: "w-16",
        cell: (r) => <span className="font-medium">{r.rank}</span>,
      },
      {
        id: "player",
        header: "Player",
        mobile: "title",
        cell: (r) => (
          <>
            <span className="block font-medium">{r.name || "—"}</span>
            <span className="block text-xs font-normal text-muted-foreground">
              {r.school_name || r.email}
            </span>
          </>
        ),
      },
      {
        id: "score",
        header: "Score",
        align: "right",
        cell: (r) => (
          <>
            {r.score} / {r.total_questions}
            {r.accuracy !== null && (
              <span className="text-muted-foreground">
                {" "}
                · {num(r.accuracy)}%
              </span>
            )}
          </>
        ),
      },
      {
        id: "time",
        header: "Time",
        align: "right",
        cell: (r) => formatDuration(r.time_taken_ms),
      },
      {
        id: "finished",
        header: "Finished",
        cell: (r) => formatDateTime(r.finished_at),
      },
    ],
    []
  )

  return (
    <div className="space-y-3">
      {!exam.results_published && (
        <Alert variant="info">
          This ranking is live and players can't see it yet.{" "}
          {exam.status === "COMPLETED"
            ? "Publish the results to show it."
            : "When the exam ends, you can publish the results."}{" "}
          Players with the same score and time share a rank.
        </Alert>
      )}
      <Card>
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(r) => r.registration_id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          onRowClick={(r) => setOpenId(r.registration_id)}
          empty={{
            title: "No finished attempts yet",
            description: "Results appear as players complete the exam.",
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: 50,
            onPageChange: setPage,
            itemLabel: "results",
          }}
        />
      </Card>
      <ResultDetailSheet
        examId={exam.id}
        registrationId={openId}
        onClose={() => setOpenId(null)}
      />
    </div>
  )
}

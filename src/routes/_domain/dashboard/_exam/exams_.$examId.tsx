import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { ArrowLeft, Download, EyeOff, Megaphone, Pencil } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { formatDateTime, formatDuration } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ConfirmationModal,
  DataTable,
  SearchableSelect,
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
  const publish = usePublishResultsMutation()
  const setStatus = useExamStatusMutation()
  const exportCsv = useExportResultsMutation()

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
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
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <Link
            to="/dashboard/exams"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> Exams
          </Link>
          <h1 className="truncate text-xl font-bold tracking-tight">
            {exam.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ExamStatusBadge status={exam.status} />
            {exam.results_published ? (
              <Badge variant="success">Results published</Badge>
            ) : (
              <Badge variant="outline">Results hidden</Badge>
            )}
            <span>Starts {formatDateTime(exam.start_time)}</span>
            <span>· {exam.time_limit_minutes} min</span>
            <span>· {exam.questions_count} questions</span>
            <span>· {exam.school ? exam.school.name_en : "All schools"}</span>
            {exam.exam_code && <span>· Code {exam.exam_code}</span>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canUpdate && (
            <>
              <SearchableSelect
                options={STATUS_OPTIONS}
                value={exam.status}
                onChange={(v) =>
                  v &&
                  v !== exam.status &&
                  setStatus.mutate({ id: exam.id, status: v as ExamStatus })
                }
                clearable={false}
                disabled={setStatus.isPending}
                triggerClassName="w-[170px]"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="mr-1.5 size-3.5" /> Edit
              </Button>
              {exam.results_published ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmPublish("unpublish")}
                >
                  <EyeOff className="mr-1.5 size-3.5" /> Unpublish
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setConfirmPublish("publish")}
                  disabled={exam.status !== "COMPLETED"}
                  title={
                    exam.status !== "COMPLETED"
                      ? "Set the exam to Completed first"
                      : undefined
                  }
                >
                  <Megaphone className="mr-1.5 size-3.5" /> Publish results
                </Button>
              )}
            </>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportCsv.mutate(exam.id)}
            disabled={exportCsv.isPending || exam.completed_count === 0}
          >
            <Download className="mr-1.5 size-3.5" /> Export CSV
          </Button>
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(t) =>
          navigate({ search: { tab: t as Tab }, replace: true })
        }
      >
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="registrations">
            Registrations ({exam.registration_count})
          </TabsTrigger>
          <TabsTrigger value="results">
            Results ({exam.completed_count})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4">
          <OverviewTab examId={exam.id} />
        </TabsContent>
        <TabsContent value="registrations" className="mt-4">
          <RegistrationsTab examId={exam.id} />
        </TabsContent>
        <TabsContent value="results" className="mt-4">
          <ResultsTab examId={exam.id} published={exam.results_published} />
        </TabsContent>
      </Tabs>

      <ExamDialog open={editOpen} onOpenChange={setEditOpen} exam={exam} />

      <ConfirmationModal
        open={!!confirmPublish}
        onOpenChange={(o) => !o && setConfirmPublish(null)}
        title={
          confirmPublish === "publish" ? "Publish results" : "Hide results"
        }
        variant={confirmPublish === "publish" ? "info" : "warning"}
        description={
          confirmPublish === "publish"
            ? `Ranks are fixed now and ${exam.completed_count} player(s) will see their score and rank in the app.`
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
    </div>
  )
}

// ------------------------------------------------------------------ overview

function StatTile({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint?: string
}) {
  return (
    <Card className="gap-1 py-4">
      <CardContent className="space-y-1 px-4">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
        {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  )
}

function OverviewTab({ examId }: { examId: string }) {
  const { data, isLoading } = useExamStatsQuery(examId)
  const s: ExamStats | undefined = data?.data
  if (isLoading || !s) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    )
  }
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatTile
          label="Registered"
          value={String(s.registrations)}
          hint={`${s.identity_verified} identity-verified`}
        />
        <StatTile
          label="Completed"
          value={String(s.by_status.completed)}
          hint={
            s.completion_rate === null
              ? undefined
              : `${num(s.completion_rate)}% completion`
          }
        />
        <StatTile
          label="Average score"
          value={`${num(s.average_score)} / ${s.total_questions}`}
        />
        <StatTile
          label="Median score"
          value={`${num(s.median_score)} / ${s.total_questions}`}
          hint={`Best ${num(s.highest_score)}`}
        />
        <StatTile
          label="Average time"
          value={formatDuration(s.average_time_ms)}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">
            Correct answers per question
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Share of players who answered each question correctly. Low bars are
            the hardest questions.
          </p>
        </CardHeader>
        <CardContent>
          {s.questions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Questions are drawn when the first player starts the exam.
            </p>
          ) : (
            <ol className="space-y-2.5">
              {s.questions.map((q) => {
                const rate = q.correct_rate ?? 0
                return (
                  <li
                    key={q.question_id}
                    className="grid grid-cols-[2rem_1fr_3.5rem] items-center gap-3"
                    title={`Q${q.index}: ${q.correct} of ${q.answered} correct`}
                  >
                    <span className="text-xs text-muted-foreground tabular-nums">
                      Q{q.index}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-xs">
                        {q.question_text_en ?? "Question removed"}
                      </p>
                      <div
                        className="h-2 w-full rounded-full bg-muted"
                        role="meter"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={q.correct_rate ?? undefined}
                        aria-label={`Question ${q.index} correct rate`}
                      >
                        <div
                          className="h-2 rounded-full bg-primary"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-right text-xs font-medium tabular-nums">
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

  const columns = useMemo<DataTableColumn<ExamRegistrationItem>[]>(
    () => [
      {
        id: "player",
        header: "Player",
        cell: (r) => (
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold">
              {r.full_name || r.user.name || "—"}
            </div>
            <div className="truncate text-[11px] text-muted-foreground">
              {r.user.email}
            </div>
          </div>
        ),
      },
      {
        id: "school",
        header: "School",
        cell: (r) => <span className="text-xs">{r.school_name || "—"}</span>,
      },
      {
        id: "identity",
        header: "Identity",
        cell: (r) => (
          <span className="text-xs">
            {r.identity_verified ? "Verified" : "Not verified"}
          </span>
        ),
      },
      {
        id: "progress",
        header: "Progress",
        cell: (r) => (
          <div className="text-xs">
            <div>{REG_LABEL[r.status]}</div>
            <div className="text-[10px] text-muted-foreground tabular-nums">
              {r.answered_count} answered
              {r.score !== null ? ` · score ${r.score}` : ""}
            </div>
          </div>
        ),
      },
      {
        id: "registered",
        header: "Registered",
        cell: (r) => (
          <span className="text-xs tabular-nums">
            {formatDateTime(r.registered_at)}
          </span>
        ),
      },
    ],
    []
  )

  return (
    <Card className="py-0">
      <TableToolbar
        searchPlaceholder="Search name, email or school…"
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
            triggerClassName="w-[160px]"
          />
        }
        onRefresh={() => refetch()}
        isRefreshing={isFetching}
      />
      <CardContent className="p-0">
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(r) => r.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          searchQuery={debounced || undefined}
          onClearSearch={() => setSearch("")}
          empty={{
            title: "No registrations yet",
            description:
              "Students register from the exam page in the mobile app.",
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
      </CardContent>
    </Card>
  )
}

// ------------------------------------------------------------------- results

function ResultsTab({
  examId,
  published,
}: {
  examId: string
  published: boolean
}) {
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<string | null>(null)
  const { data, isLoading, isError, refetch } = useExamResultsQuery(examId, {
    page,
    limit: 50,
  })

  const columns = useMemo<DataTableColumn<ExamResultItem>[]>(
    () => [
      {
        id: "rank",
        header: "Rank",
        headClassName: "w-16",
        cell: (r) => (
          <span className="text-sm font-semibold tabular-nums">{r.rank}</span>
        ),
      },
      {
        id: "player",
        header: "Player",
        cell: (r) => (
          <button
            type="button"
            className="min-w-0 text-left"
            onClick={() => setOpenId(r.registration_id)}
          >
            <span className="block truncate text-xs font-semibold hover:underline">
              {r.name || "—"}
            </span>
            <span className="block truncate text-[11px] text-muted-foreground">
              {r.school_name || r.email}
            </span>
          </button>
        ),
      },
      {
        id: "score",
        header: "Score",
        cell: (r) => (
          <span className="text-xs tabular-nums">
            {r.score}/{r.total_questions}
            <span className="text-muted-foreground">
              {" "}
              · {r.accuracy === null ? "—" : `${num(r.accuracy)}%`}
            </span>
          </span>
        ),
      },
      {
        id: "time",
        header: "Time",
        cell: (r) => (
          <span className="text-xs tabular-nums">
            {formatDuration(r.time_taken_ms)}
          </span>
        ),
      },
      {
        id: "finished",
        header: "Finished",
        cell: (r) => (
          <span className="text-xs tabular-nums">
            {formatDateTime(r.finished_at)}
          </span>
        ),
      },
    ],
    []
  )

  return (
    <div className="space-y-3">
      {!published && (
        <p className="text-xs text-muted-foreground">
          Live ranking — players can't see results until you publish them. Ties
          share a rank (same score and time).
        </p>
      )}
      <Card className="py-0">
        <CardContent className="p-0">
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
        </CardContent>
      </Card>
      <ResultDetailSheet
        examId={examId}
        registrationId={openId}
        onClose={() => setOpenId(null)}
      />
    </div>
  )
}

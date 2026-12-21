import { createFileRoute } from "@tanstack/react-router"
import { lazy, Suspense, useState } from "react"
import { toast } from "sonner"
import { Plus, Upload } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { ActionButton } from "@/components/ui/action-button"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { RichText } from "@/components/ui/rich-text"
import {
  ActiveBadge,
  ConfirmationModal,
  DataTable,
  SearchableSelect,
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useCategoriesQuery } from "../_category/_hooks/useCategory"
import { useGradesQuery } from "../_grade/_hooks/useGrade"
import { useGradeCategoriesQuery } from "../_grade/_hooks/useGradeCategory"
import {
  useDeleteQuestionMutation,
  useQuestionsQuery,
} from "./_hooks/useQuestion"
import { DIFFICULTIES, QUESTION_TYPES } from "./_lib/labels"
import { QuestionDetailDialog } from "./components/QuestionDetailDialog"
import { QuestionImportDialog } from "./components/QuestionImportDialog"
import type { QuestionItem } from "./_types/question.types"

export const Route = createFileRoute("/_domain/dashboard/_question/question")({
  beforeLoad: requirePermission("read:questions"),
  component: QuestionsPage,
})

// The text editor is big; this way the list doesn't wait for it.
const QuestionDialog = lazy(() =>
  import("./components/QuestionDialog").then((m) => ({
    default: m.QuestionDialog,
  }))
)

const PAGE_SIZE = 10
const NO_FILTERS = { gradeId: "", categoryId: "", type: "", difficulty: "" }

const toOption = (item: { id: string; name_en: string; name_kh: string }) => ({
  value: item.id,
  label: item.name_en,
  description: item.name_kh || undefined,
})

function QuestionsPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [filters, setFilters] = useState(NO_FILTERS)
  const debouncedSearch = useDebouncedValue(search, 350)
  const [dialog, setDialog] = useState<"edit" | "view" | "import" | null>(null)
  const [active, setActive] = useState<QuestionItem | null>(null)
  const [toDelete, setToDelete] = useState<QuestionItem | null>(null)

  const { gradeId, categoryId, type, difficulty } = filters
  const { data, isLoading, isFetching, isError, refetch } = useQuestionsQuery(
    page,
    PAGE_SIZE,
    debouncedSearch,
    categoryId || undefined,
    gradeId || undefined,
    type || undefined,
    difficulty || undefined
  )
  const [gradesOpened, setGradesOpened] = useState(false)
  const [categoriesOpened, setCategoriesOpened] = useState(false)
  const grades = useGradesQuery(1, 100, "", gradesOpened)
  const allCategories = useCategoriesQuery(1, 100, "", true, categoriesOpened)
  const gradeCategories = useGradeCategoriesQuery(gradeId, categoriesOpened)
  const ofGrade = (gradeId && gradeCategories.data?.data) || []
  const categories = ofGrade.length ? ofGrade : (allCategories.data?.data ?? [])
  const deleteMutation = useDeleteQuestionMutation()

  const activeFilterCount = Object.values(filters).filter(Boolean).length
  const filter = (change: Partial<typeof NO_FILTERS>) => {
    setFilters({ ...filters, ...change })
    setPage(1)
  }
  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }
  const openDialog = (
    next: "edit" | "view" | "import",
    question: QuestionItem | null = null
  ) => {
    setActive(question)
    setDialog(next)
  }
  const closeDialog = (open: boolean) => !open && setDialog(null)

  const columns: DataTableColumn<QuestionItem>[] = [
    {
      id: "question",
      header: "Question",
      cellClassName: "max-w-96",
      cell: (q) => (
        <>
          <div className="line-clamp-2 font-medium">
            <RichText inline text={q.question_text_en} />
          </div>
          <div className="line-clamp-1 text-xs font-normal text-muted-foreground">
            <RichText inline text={q.question_text_kh} />
          </div>
        </>
      ),
    },
    { id: "grade", header: "Grade", cell: (q) => q.grade?.name_en ?? "—" },
    {
      id: "category",
      header: "Category",
      cell: (q) => q.category?.name_en ?? "—",
    },
    {
      id: "type",
      header: "Type",
      cell: (q) => QUESTION_TYPES[q.question_type] ?? q.question_type,
    },
    {
      id: "difficulty",
      header: "Difficulty",
      cell: (q) => DIFFICULTIES[q.difficulty_level],
    },
    { id: "xp", header: "XP", align: "right", cell: (q) => q.xp_value },
    {
      id: "status",
      header: "Status",
      cell: (q) => <ActiveBadge active={q.is_active} />,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (q) => (
        <div className="flex justify-end gap-1">
          <ActionButton
            actionType="info"
            tooltip="View question"
            onClick={() => openDialog("view", q)}
          />
          <ActionButton
            actionType="edit"
            tooltip="Edit question"
            onClick={() => openDialog("edit", q)}
          />
          <ActionButton
            actionType="delete"
            tooltip="Delete question"
            onClick={() => setToDelete(q)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Questions"
        description="The question bank that quiz packages, exams and battles draw from."
      >
        <Button variant="secondary" onClick={() => openDialog("import")}>
          <Upload /> Import
        </Button>
        <Button onClick={() => openDialog("edit")}>
          <Plus /> Add question
        </Button>
      </PageHeader>

      <Card>
        <TableToolbar
          searchPlaceholder="Search questions"
          searchValue={search}
          onSearchChange={changeSearch}
          filters={
            <>
              <SearchableSelect
                options={(grades.data?.data ?? []).map(toOption)}
                isLoading={grades.isLoading}
                onOpen={() => setGradesOpened(true)}
                value={gradeId}
                onChange={(id) => filter({ gradeId: id, categoryId: "" })}
                placeholder="All grades"
                searchPlaceholder="Search grades"
                triggerClassName="w-40"
              />
              <SearchableSelect
                options={categories.map(toOption)}
                isLoading={allCategories.isLoading || gradeCategories.isLoading}
                onOpen={() => setCategoriesOpened(true)}
                value={categoryId}
                onChange={(id) => filter({ categoryId: id })}
                sortable="asc"
                placeholder="All categories"
                searchPlaceholder="Search categories"
                triggerClassName="w-44"
              />
              <SearchableSelect
                options={Object.entries(QUESTION_TYPES).map(
                  ([value, label]) => ({ value, label })
                )}
                value={type}
                onChange={(value) => filter({ type: value })}
                placeholder="All types"
                searchPlaceholder="Search types"
                triggerClassName="w-40"
              />
              <SearchableSelect
                options={Object.entries(DIFFICULTIES).map(([value, label]) => ({
                  value,
                  label,
                }))}
                value={difficulty}
                onChange={(value) => filter({ difficulty: value })}
                placeholder="All difficulties"
                searchPlaceholder="Search difficulties"
                triggerClassName="w-40"
              />
            </>
          }
          activeFilterCount={activeFilterCount}
          onResetFilters={() => filter(NO_FILTERS)}
          onRefresh={() =>
            refetch().then(() => toast.success("Questions refreshed"))
          }
          isRefreshing={isFetching}
        />
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(q) => q.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          searchQuery={debouncedSearch || undefined}
          onClearSearch={() => changeSearch("")}
          isFiltered={activeFilterCount > 0}
          onResetFilters={() => filter(NO_FILTERS)}
          empty={{
            title: "No questions yet",
            description: "Add one, or import many at once from a file.",
            actionLabel: "Add question",
            onAction: () => openDialog("edit"),
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "questions",
          }}
        />
      </Card>

      <Suspense fallback={null}>
        <QuestionDialog
          open={dialog === "edit"}
          onOpenChange={closeDialog}
          question={active}
        />
      </Suspense>
      <QuestionDetailDialog
        open={dialog === "view"}
        onOpenChange={closeDialog}
        question={active}
      />
      <QuestionImportDialog
        open={dialog === "import"}
        onOpenChange={closeDialog}
      />

      <ConfirmationModal
        variant="destructive"
        title="Delete this question?"
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        description={
          <>
            <span className="line-clamp-3 font-medium text-foreground">
              <RichText inline text={toDelete?.question_text_en} />
            </span>
            It will be deleted for good.
          </>
        }
        onConfirm={() =>
          toDelete &&
          deleteMutation.mutate(toDelete.id, {
            onSuccess: () => setToDelete(null),
          })
        }
        isPending={deleteMutation.isPending}
        confirmText="Delete question"
      />
    </>
  )
}

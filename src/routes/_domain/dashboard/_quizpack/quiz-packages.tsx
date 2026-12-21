import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { ListChecks, Plus } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { ActionButton } from "@/components/ui/action-button"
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
import { SchoolSelect } from "../_school/_components/SchoolSelect"
import {
  useDeleteQuizPackageMutation,
  useQuizPackagesQuery,
} from "./_hooks/useQuizpack"
import { QuizpackDialog } from "./_components/QuizpackDialog"
import { QuizPackageQuestionsDialog } from "./_components/QuizPackageQuestionsDialog"
import type { QuizPackageItem } from "./_types/quizpack.types"

export const Route = createFileRoute(
  "/_domain/dashboard/_quizpack/quiz-packages"
)({
  beforeLoad: requirePermission("read:quiz_packages"),
  component: QuizPackagesPage,
})

const PAGE_SIZE = 10

function QuizPackagesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [schoolId, setSchoolId] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)
  const [dialog, setDialog] = useState<"edit" | "questions" | null>(null)
  const [active, setActive] = useState<QuizPackageItem | null>(null)
  const [toDelete, setToDelete] = useState<QuizPackageItem | null>(null)

  const { data, isLoading, isFetching, isError, refetch } =
    useQuizPackagesQuery(
      page,
      PAGE_SIZE,
      debouncedSearch,
      categoryId || undefined,
      true,
      schoolId || undefined
    )
  const [categoriesOpened, setCategoriesOpened] = useState(false)
  const categories = useCategoriesQuery(1, 100, "", true, categoriesOpened)
  const deleteMutation = useDeleteQuizPackageMutation()

  const activeFilterCount = [categoryId, schoolId].filter(Boolean).length
  const resetFilters = () => {
    setCategoryId("")
    setSchoolId("")
    setPage(1)
  }
  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }
  const openDialog = (
    next: "edit" | "questions",
    pkg: QuizPackageItem | null
  ) => {
    setActive(pkg)
    setDialog(next)
  }
  const closeDialog = (open: boolean) => !open && setDialog(null)

  const columns: DataTableColumn<QuizPackageItem>[] = [
    {
      id: "title",
      header: "Title",
      cellClassName: "max-w-72",
      cell: (p) => (
        <>
          <div className="font-medium">{p.title}</div>
          {p.description && (
            <div className="truncate text-xs font-normal text-muted-foreground">
              {p.description}
            </div>
          )}
        </>
      ),
    },
    {
      id: "category",
      header: "Category",
      cell: (p) =>
        p.category?.name_en ?? <span className="text-muted-foreground">—</span>,
    },
    {
      id: "school",
      header: "School",
      cell: (p) =>
        p.school?.name_en ?? (
          <span className="text-muted-foreground">All schools</span>
        ),
    },
    {
      id: "price",
      header: "Price",
      align: "right",
      cell: (p) =>
        p.is_free ? "Free" : `${p.price_coins.toLocaleString("en-US")} coins`,
    },
    {
      id: "session",
      header: "Per session",
      align: "right",
      cell: (p) => p.questions_per_session ?? "10 (default)",
    },
    {
      id: "status",
      header: "Status",
      cell: (p) => <ActiveBadge active={p.is_active} />,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (p) => (
        <div className="flex justify-end gap-1">
          <ActionButton
            actionType="view"
            icon={ListChecks}
            tooltip="Choose questions"
            onClick={() => openDialog("questions", p)}
          />
          <ActionButton
            actionType="edit"
            tooltip="Edit quiz package"
            onClick={() => openDialog("edit", p)}
          />
          <ActionButton
            actionType="delete"
            tooltip="Delete quiz package"
            onClick={() => setToDelete(p)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Quiz packages"
        description="Sets of practice questions that students open for free or with coins."
      >
        <Button onClick={() => openDialog("edit", null)}>
          <Plus /> Add quiz package
        </Button>
      </PageHeader>

      <Card>
        <TableToolbar
          searchPlaceholder="Search titles"
          searchValue={search}
          onSearchChange={changeSearch}
          filters={
            <>
              <SearchableSelect
                options={(categories.data?.data ?? []).map((c) => ({
                  value: c.id,
                  label: c.name_en,
                  description: c.name_kh || undefined,
                }))}
                isLoading={categories.isLoading}
                onOpen={() => setCategoriesOpened(true)}
                value={categoryId}
                onChange={(id) => {
                  setCategoryId(id)
                  setPage(1)
                }}
                sortable="asc"
                placeholder="All categories"
                searchPlaceholder="Search categories"
                triggerClassName="w-48"
              />
              <SchoolSelect
                value={schoolId}
                onChange={(id) => {
                  setSchoolId(id)
                  setPage(1)
                }}
                placeholder="All schools"
                triggerClassName="w-48"
              />
            </>
          }
          activeFilterCount={activeFilterCount}
          onResetFilters={resetFilters}
          onRefresh={() =>
            refetch().then(() => toast.success("Quiz packages refreshed"))
          }
          isRefreshing={isFetching}
        />
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(p) => p.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          searchQuery={debouncedSearch || undefined}
          onClearSearch={() => changeSearch("")}
          isFiltered={activeFilterCount > 0}
          onResetFilters={resetFilters}
          empty={{
            title: "No quiz packages yet",
            description: "Add one, then choose its questions.",
            actionLabel: "Add quiz package",
            onAction: () => openDialog("edit", null),
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "quiz packages",
          }}
        />
      </Card>

      <QuizpackDialog
        open={dialog === "edit"}
        onOpenChange={closeDialog}
        quizpack={active}
      />
      {/* Loads the question bank, so only once someone asks for it. */}
      {active && (
        <QuizPackageQuestionsDialog
          open={dialog === "questions"}
          onOpenChange={closeDialog}
          quizpack={active}
        />
      )}

      <ConfirmationModal
        variant="destructive"
        title="Delete this quiz package?"
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        description={
          <>
            <span className="font-medium text-foreground">
              {toDelete?.title}
            </span>{" "}
            will be deleted for good. Its questions stay in the question bank.
          </>
        }
        onConfirm={() =>
          toDelete &&
          deleteMutation.mutate(toDelete.id, {
            onSuccess: () => setToDelete(null),
          })
        }
        isPending={deleteMutation.isPending}
        confirmText="Delete quiz package"
      />
    </>
  )
}

import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { ListOrdered, Plus } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { Badge } from "@/components/ui/badge"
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
import { useGradesQuery } from "../_grade/_hooks/useGrade"
import {
  useDeleteLearningPathMutation,
  useLearningPathsQuery,
} from "./_hooks/useLearningPath"
import { LearningPathDialog } from "./_components/LearningPathDialog"
import { PathBuilderDialog } from "./_components/PathBuilderDialog"
import type { LearningPathItem } from "./_types/learningpath.types"

export const Route = createFileRoute(
  "/_domain/dashboard/_learningpath/learning-path"
)({
  beforeLoad: requirePermission("read:learning_paths"),
  component: LearningPathPage,
})

const PAGE_SIZE = 10

const toOption = (item: { id: string; name_en: string; name_kh: string }) => ({
  value: item.id,
  label: item.name_en,
  description: item.name_kh || undefined,
})

function LearningPathPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [gradeId, setGradeId] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)
  const [dialog, setDialog] = useState<"edit" | "packages" | null>(null)
  const [active, setActive] = useState<LearningPathItem | null>(null)
  const [toDelete, setToDelete] = useState<LearningPathItem | null>(null)

  const { data, isLoading, isFetching, isError, refetch } =
    useLearningPathsQuery(
      page,
      PAGE_SIZE,
      debouncedSearch,
      categoryId || undefined,
      gradeId || undefined
    )
  const [categoriesOpened, setCategoriesOpened] = useState(false)
  const [gradesOpened, setGradesOpened] = useState(false)
  const categories = useCategoriesQuery(1, 100, "", true, categoriesOpened)
  const grades = useGradesQuery(1, 100, "", gradesOpened)
  const deleteMutation = useDeleteLearningPathMutation()

  const activeFilterCount = [categoryId, gradeId].filter(Boolean).length
  const resetFilters = () => {
    setCategoryId("")
    setGradeId("")
    setPage(1)
  }
  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }
  const openDialog = (
    next: "edit" | "packages",
    path: LearningPathItem | null
  ) => {
    setActive(path)
    setDialog(next)
  }
  const closeDialog = (open: boolean) => !open && setDialog(null)

  const columns: DataTableColumn<LearningPathItem>[] = [
    {
      id: "title",
      header: "Title",
      cellClassName: "max-w-80",
      cell: (p) => (
        <>
          <div className="font-medium">{p.title_en}</div>
          <div className="text-xs font-normal text-muted-foreground">
            {p.title_kh}
          </div>
        </>
      ),
    },
    {
      id: "grade",
      header: "Grade",
      cell: (p) => p.grade?.name_en ?? "—",
    },
    {
      id: "category",
      header: "Category",
      cell: (p) => p.category?.name_en ?? "—",
    },
    {
      id: "position",
      header: "Position",
      align: "right",
      cell: (p) => p.sequence_order ?? p.sequenceOrder ?? p.sequence ?? 1,
    },
    {
      id: "packages",
      header: "Packages",
      align: "right",
      cell: (p) => (p.quiz_packages || p.quizPackages || []).length,
    },
    {
      id: "rules",
      header: "Rules",
      cell: (p) => (
        <>
          <div>
            Pass at {p.pass_score_percentage ?? p.passScorePercentage ?? 70}%
          </div>
          <div className="text-xs text-muted-foreground">
            {p.xp_reward ?? p.xpReward ?? 100} XP
            {(p.allow_skip ?? p.allowSkip) && " · can be skipped"}
          </div>
        </>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (p) => (
        <div className="inline-flex flex-wrap gap-1">
          {(p.is_published ?? p.isPublished) ? (
            <Badge variant="info">Published</Badge>
          ) : (
            <Badge>Draft</Badge>
          )}
          <ActiveBadge active={p.is_active} />
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: (p) => (
        <div className="flex justify-end gap-1">
          <ActionButton
            actionType="info"
            icon={ListOrdered}
            tooltip="Arrange quiz packages"
            onClick={() => openDialog("packages", p)}
          />
          <ActionButton
            actionType="edit"
            tooltip="Edit learning path"
            onClick={() => openDialog("edit", p)}
          />
          <ActionButton
            actionType="delete"
            tooltip="Delete learning path"
            onClick={() => setToDelete(p)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Learning paths"
        description="Step-by-step routes through quiz packages, one set for each grade and category."
      >
        <Button onClick={() => openDialog("edit", null)}>
          <Plus /> Add learning path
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
                options={(categories.data?.data ?? []).map(toOption)}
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
              <SearchableSelect
                options={(grades.data?.data ?? []).map(toOption)}
                isLoading={grades.isLoading}
                onOpen={() => setGradesOpened(true)}
                value={gradeId}
                onChange={(id) => {
                  setGradeId(id)
                  setPage(1)
                }}
                placeholder="All grades"
                searchPlaceholder="Search grades"
                triggerClassName="w-40"
              />
            </>
          }
          activeFilterCount={activeFilterCount}
          onResetFilters={resetFilters}
          onRefresh={() =>
            refetch().then(() => toast.success("Learning paths refreshed"))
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
            title: "No learning paths yet",
            description: "Add one, then attach its quiz packages.",
            actionLabel: "Add learning path",
            onAction: () => openDialog("edit", null),
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "learning paths",
          }}
        />
      </Card>

      <LearningPathDialog
        open={dialog === "edit"}
        onOpenChange={closeDialog}
        learningPath={active}
      />
      <PathBuilderDialog
        open={dialog === "packages"}
        onOpenChange={closeDialog}
        learningPath={active}
      />

      <ConfirmationModal
        variant="destructive"
        title="Delete this learning path?"
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        description={
          <>
            <span className="font-medium text-foreground">
              {toDelete?.title_en}
            </span>{" "}
            will be deleted for good. Detach its quiz packages first, or it
            can't be deleted.
          </>
        }
        onConfirm={() =>
          toDelete &&
          deleteMutation.mutate(toDelete.id, {
            onSuccess: () => setToDelete(null),
          })
        }
        isPending={deleteMutation.isPending}
        confirmText="Delete learning path"
      />
    </>
  )
}

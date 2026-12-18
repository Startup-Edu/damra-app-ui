import { createFileRoute } from "@tanstack/react-router"
import { requirePermission } from "@/lib/route-guards"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Plus } from "lucide-react"
import {
  ConfirmationModal,
  SearchableSelect,
  EmptyStateRow,
  TableToolbar,
  DataTablePagination,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import {
  useLearningPathsQuery,
  useDeleteLearningPathMutation,
} from "./_hooks/useLearningPath"
import { useCategoriesQuery } from "../_category/_hooks/useCategory"
import { useGradesQuery } from "../_grade/_hooks/useGrade"
import type { LearningPathItem } from "./_types/learningpath.types"
import { LearningPathDialog } from "./_components/LearningPathDialog"
import { PathBuilderDialog } from "./_components/PathBuilderDialog"
import { toast } from "sonner"
import { ActionButton } from "@/components/ui/action-button"

export const Route = createFileRoute(
  "/_domain/dashboard/_learningpath/learning-path"
)({
  beforeLoad: requirePermission("read:learning_paths"),
  component: LearningPathPage,
})

function LearningPathPage() {
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)

  // Filter States
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all")
  const [selectedGradeId, setSelectedGradeId] = useState<string>("all")

  // Dialog triggers
  const [dialogOpen, setDialogOpen] = useState(false)
  const [activeLearningPath, setActiveLearningPath] =
    useState<LearningPathItem | null>(null)

  const [builderDialogOpen, setBuilderDialogOpen] = useState(false)
  const [pathForBuilder, setPathForBuilder] = useState<LearningPathItem | null>(
    null
  )

  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)
  const [learningPathToDelete, setLearningPathToDelete] =
    useState<LearningPathItem | null>(null)

  // Filters mapping
  const filterCategory =
    selectedCategoryId === "all" ? undefined : selectedCategoryId
  const filterGrade = selectedGradeId === "all" ? undefined : selectedGradeId

  // Fetch learning paths using React Query
  const { data, isLoading, isFetching, isError, refetch } =
    useLearningPathsQuery(
      page,
      limit,
      debouncedSearch,
      filterCategory,
      filterGrade
    )

  // Fetch categories and grades for toolbar filters
  const { data: categoriesResponse } = useCategoriesQuery(1, 100, "", true)
  const { data: gradesResponse } = useGradesQuery(1, 100, "")

  const categories = categoriesResponse?.data || []
  const grades = gradesResponse?.data || []

  const categoryFilterOptions = [
    { value: "all", label: "All Categories" },
    ...categories.map((c) => ({
      value: c.id,
      label: c.name_en,
      description: c.name_kh,
    })),
  ]

  const gradeFilterOptions = [
    { value: "all", label: "All Grades" },
    ...grades.map((g) => ({
      value: g.id,
      label: g.name_en,
      description: g.name_kh,
    })),
  ]

  const deleteMutation = useDeleteLearningPathMutation()

  const learningPaths = data?.data || []
  const totalElements = data?.total_elements || 0
  const totalPages = data?.total_pages || 1

  const handleAdd = () => {
    setActiveLearningPath(null)
    setDialogOpen(true)
  }

  const handleEdit = (item: LearningPathItem) => {
    setActiveLearningPath(item)
    setDialogOpen(true)
  }

  const handleBuildPath = (item: LearningPathItem) => {
    setPathForBuilder(item)
    setBuilderDialogOpen(true)
  }

  const handleDeleteTrigger = (item: LearningPathItem) => {
    setLearningPathToDelete(item)
    setDeleteAlertOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (learningPathToDelete) {
      deleteMutation.mutate(learningPathToDelete.id, {
        onSuccess: () => {
          setDeleteAlertOpen(false)
          setLearningPathToDelete(null)
        },
      })
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <PageHeader
        title="Learning Path"
        description="Manage user-journey roadmaps, path nodes, and category/grade alignments."
      >
        <Button onClick={handleAdd} size="sm">
          <Plus className="mr-1.5 h-3.5 w-3.5" /> Add Learning Path
        </Button>
      </PageHeader>

      {/* Main Content Card */}
      <Card className="gap-0 py-0">
        {/* Toolbar */}
        <TableToolbar
          searchPlaceholder="Search learning paths by English or Khmer title..."
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val)
            setPage(1)
          }}
          filters={
            <>
              <SearchableSelect
                options={categoryFilterOptions}
                value={selectedCategoryId}
                onChange={(val) => {
                  setSelectedCategoryId(val || "all")
                  setPage(1)
                }}
                sortable="asc"
                placeholder="All Categories"
                searchPlaceholder="Search category..."
                triggerClassName="w-[180px]"
              />
              <SearchableSelect
                options={gradeFilterOptions}
                value={selectedGradeId}
                onChange={(val) => {
                  setSelectedGradeId(val || "all")
                  setPage(1)
                }}
                sortable="asc"
                placeholder="All Grades"
                searchPlaceholder="Search grade..."
                triggerClassName="w-[150px]"
              />
            </>
          }
          onRefresh={() => {
            refetch().then(() => {
              toast.success("Learning paths list refreshed successfully")
            })
          }}
          isRefreshing={isFetching}
        />

        <CardContent className="p-0">
          <div className="relative w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-[90px]">Sequence</TableHead>
                  <TableHead>Learning Path Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>XP & Pass Rules</TableHead>
                  <TableHead>Quiz Packages</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[140px] text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  // Loading Skeletons
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="pl-6">
                        <Skeleton className="h-4 w-12" />
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1.5">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3.5 w-24" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-14 rounded-full" />
                      </TableCell>
                      <TableCell className="pr-6">
                        <div className="flex justify-end gap-2">
                          <Skeleton className="h-8 w-8 rounded-md" />
                          <Skeleton className="h-8 w-8 rounded-md" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : isError ? (
                  <EmptyStateRow
                    colSpan={8}
                    variant="error"
                    onAction={() => refetch()}
                  />
                ) : learningPaths.length === 0 ? (
                  debouncedSearch ? (
                    <EmptyStateRow
                      colSpan={8}
                      variant="search"
                      searchQuery={debouncedSearch}
                      onClear={() => {
                        setSearch("")
                        setPage(1)
                      }}
                    />
                  ) : selectedCategoryId !== "all" ||
                    selectedGradeId !== "all" ? (
                    <EmptyStateRow
                      colSpan={8}
                      variant="filter"
                      title="No learning paths match active filters"
                      description="No learning paths were found with the selected category or grade. Try adjusting or resetting your filters."
                      onClear={() => {
                        setSelectedCategoryId("all")
                        setSelectedGradeId("all")
                        setPage(1)
                      }}
                    />
                  ) : (
                    <EmptyStateRow
                      colSpan={8}
                      variant="empty"
                      title="No learning paths created yet"
                      description="Create your first structured learning path with quiz packages."
                      actionLabel="Create Learning Path"
                      actionIcon={Plus}
                      onAction={() => {
                        setActiveLearningPath(null)
                        setDialogOpen(true)
                      }}
                    />
                  )
                ) : (
                  // Data List
                  learningPaths.map((l) => {
                    const pkgs = l.quiz_packages || l.quizPackages || []
                    const xp = l.xp_reward ?? l.xpReward ?? 100
                    const pass =
                      l.pass_score_percentage ?? l.passScorePercentage ?? 70
                    const skip = l.allow_skip ?? l.allowSkip ?? false

                    return (
                      <TableRow key={l.id}>
                        {/* Sequence */}
                        <TableCell className="font-bold">
                          #
                          {l.sequence_order ??
                            l.sequenceOrder ??
                            l.sequence ??
                            1}
                        </TableCell>

                        {/* Learning Path Title */}
                        <TableCell className="space-y-1">
                          <div className="text-xs font-semibold">
                            {l.title_en}
                          </div>
                          <div className="text-xs font-medium text-muted-foreground">
                            {l.title_kh}
                          </div>
                        </TableCell>

                        {/* Category Column */}
                        <TableCell className="text-xs font-medium">
                          {l.category ? (
                            <span>{l.category.name_en}</span>
                          ) : (
                            <span>-</span>
                          )}
                        </TableCell>

                        {/* Grade Column */}
                        <TableCell className="text-xs font-medium">
                          {l.grade ? (
                            <Badge variant="outline">{l.grade.name_en}</Badge>
                          ) : (
                            <span>-</span>
                          )}
                        </TableCell>

                        {/* XP & Pass Rules Column */}
                        <TableCell>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge
                              variant="secondary"
                              className="border-amber-500/20 bg-amber-500/10 text-[10px] text-amber-600 dark:text-amber-400"
                            >
                              {xp} XP
                            </Badge>
                            <Badge
                              variant="secondary"
                              className="border-emerald-500/20 bg-emerald-500/10 text-[10px] text-emerald-600 dark:text-emerald-400"
                            >
                              {pass}% Pass
                            </Badge>
                            {skip && (
                              <Badge
                                variant="outline"
                                className="border-blue-500/30 text-[9px] text-blue-600"
                              >
                                Skip Allowed
                              </Badge>
                            )}
                          </div>
                        </TableCell>

                        {/* Quiz Packages Column */}
                        <TableCell>
                          <Badge
                            variant={pkgs.length > 0 ? "secondary" : "outline"}
                            className="text-[10px]"
                          >
                            {pkgs.length} Package{pkgs.length === 1 ? "" : "s"}
                          </Badge>
                        </TableCell>

                        {/* Status Column */}
                        <TableCell>
                          <div className="flex flex-col items-start gap-1">
                            {l.is_active ? (
                              <Badge variant="success" className="text-[10px]">
                                Active
                              </Badge>
                            ) : (
                              <Badge
                                variant="destructive"
                                className="text-[10px]"
                              >
                                Inactive
                              </Badge>
                            )}
                            {(l.is_published ?? l.isPublished) ? (
                              <Badge
                                variant="secondary"
                                className="border-emerald-500/20 bg-emerald-500/10 text-[9px] text-emerald-600 dark:text-emerald-400"
                              >
                                Published
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="text-[9px] text-neutral-400"
                              >
                                Draft
                              </Badge>
                            )}
                          </div>
                        </TableCell>

                        {/* Actions Column */}
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <ActionButton
                              actionType="info"
                              tooltip="Path Builder & Quiz Packages"
                              onClick={() => handleBuildPath(l)}
                            />
                            <ActionButton
                              actionType="edit"
                              tooltip="Edit Learning Path"
                              onClick={() => handleEdit(l)}
                            />
                            <ActionButton
                              actionType="delete"
                              tooltip="Delete Learning Path"
                              onClick={() => handleDeleteTrigger(l)}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Footer */}
          {!isLoading && !isError && learningPaths.length > 0 && (
            <DataTablePagination
              currentPage={page}
              totalPages={totalPages}
              totalItems={totalElements}
              pageSize={limit}
              itemName="learning paths"
              onPageChange={setPage}
            />
          )}
        </CardContent>
      </Card>

      {/* Learning Path Create/Edit Dialog Form */}
      <LearningPathDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        learningPath={activeLearningPath}
      />

      <PathBuilderDialog
        open={builderDialogOpen}
        onOpenChange={setBuilderDialogOpen}
        learningPath={pathForBuilder}
      />

      {/* Learning Path Delete Confirmation Dialog */}
      <ConfirmationModal
        variant="destructive"
        title="Delete this learning path?"
        open={deleteAlertOpen}
        onOpenChange={setDeleteAlertOpen}
        description={
          <>
            This will permanently delete the learning path{" "}
            <span className="font-semibold text-destructive">
              "{learningPathToDelete?.title_en}"
            </span>{" "}
            ({learningPathToDelete?.title_kh}). This learning path must not
            contain any quiz packages or questions. This operation cannot be
            undone.
          </>
        }
        onConfirm={handleDeleteConfirm}
        isPending={deleteMutation.isPending}
        confirmText="Delete Learning Path"
      />
    </div>
  )
}

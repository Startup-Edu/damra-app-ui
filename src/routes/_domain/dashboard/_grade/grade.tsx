import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { FolderTree, Plus } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { ActionButton } from "@/components/ui/action-button"
import {
  ActiveBadge,
  ConfirmationModal,
  DataTable,
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useDeleteGradeMutation, useGradesQuery } from "./_hooks/useGrade"
import { GradeCategoriesDialog } from "./_components/GradeCategoriesDialog"
import { GradeDialog } from "./_components/GradeDialog"
import type { GradeItem } from "./_types/grade.types"

export const Route = createFileRoute("/_domain/dashboard/_grade/grade")({
  beforeLoad: requirePermission("read:grades"),
  component: GradesPage,
})

const PAGE_SIZE = 10

function GradesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)
  const [dialog, setDialog] = useState<"edit" | "categories" | null>(null)
  const [active, setActive] = useState<GradeItem | null>(null)
  const [toDelete, setToDelete] = useState<GradeItem | null>(null)

  const { data, isLoading, isFetching, isError, refetch } = useGradesQuery(
    page,
    PAGE_SIZE,
    debouncedSearch
  )
  const deleteMutation = useDeleteGradeMutation()

  const openDialog = (next: "edit" | "categories", grade: GradeItem | null) => {
    setActive(grade)
    setDialog(next)
  }
  const closeDialog = (open: boolean) => !open && setDialog(null)
  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const columns: DataTableColumn<GradeItem>[] = [
    {
      id: "grade",
      header: "Grade",
      cell: (g) => (
        <>
          <div className="font-medium">{g.name_en}</div>
          <div className="text-xs font-normal text-muted-foreground">
            {g.name_kh}
          </div>
        </>
      ),
    },
    {
      id: "number",
      header: "Grade number",
      align: "right",
      cell: (g) => g.grade_number,
    },
    {
      id: "order",
      header: "Sort order",
      align: "right",
      cell: (g) => g.sort_order,
    },
    {
      id: "status",
      header: "Status",
      cell: (g) => <ActiveBadge active={g.is_active} />,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (g) => (
        <div className="flex justify-end gap-1">
          <ActionButton
            actionType="info"
            icon={FolderTree}
            tooltip="Choose categories"
            onClick={() => openDialog("categories", g)}
          />
          <ActionButton
            actionType="edit"
            tooltip="Edit grade"
            onClick={() => openDialog("edit", g)}
          />
          <ActionButton
            actionType="delete"
            tooltip="Delete grade"
            onClick={() => setToDelete(g)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Grades"
        description="School grades, and the categories each one can use."
      >
        <Button onClick={() => openDialog("edit", null)}>
          <Plus /> Add grade
        </Button>
      </PageHeader>

      <Card>
        <TableToolbar
          searchPlaceholder="Search grades"
          searchValue={search}
          onSearchChange={changeSearch}
          onRefresh={() =>
            refetch().then(() => toast.success("Grades refreshed"))
          }
          isRefreshing={isFetching}
        />
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(g) => g.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          searchQuery={debouncedSearch || undefined}
          onClearSearch={() => changeSearch("")}
          empty={{
            title: "No grades yet",
            description:
              "Add a grade to give it categories and learning paths.",
            actionLabel: "Add grade",
            onAction: () => openDialog("edit", null),
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "grades",
          }}
        />
      </Card>

      <GradeDialog
        open={dialog === "edit"}
        onOpenChange={closeDialog}
        grade={active}
      />
      <GradeCategoriesDialog
        open={dialog === "categories"}
        onOpenChange={closeDialog}
        grade={active}
      />

      <ConfirmationModal
        variant="destructive"
        title="Delete this grade?"
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        description={
          <>
            <span className="font-medium text-foreground">
              {toDelete?.name_en}
            </span>{" "}
            will be deleted for good. Grades that still have learning paths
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
        confirmText="Delete grade"
      />
    </>
  )
}

import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { Folder, Plus, Tag } from "lucide-react"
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
import {
  useCategoriesQuery,
  useDeleteCategoryMutation,
} from "./_hooks/useCategory"
import { CategoryDialog } from "./_components/CategoryDialog"
import type { CategoryItem } from "./_types/category.types"

export const Route = createFileRoute("/_domain/dashboard/_category/category")({
  beforeLoad: requirePermission("read:categories"),
  component: CategoriesPage,
})

const PAGE_SIZE = 10

function CategoryIcon({ category }: { category: CategoryItem }) {
  const [broken, setBroken] = useState(false)
  const Fallback = category.parent_id ? Tag : Folder
  return (
    <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
      {category.icon_url && !broken ? (
        <img
          src={category.icon_url}
          alt=""
          className="size-5 object-contain"
          onError={() => setBroken(true)}
        />
      ) : (
        <Fallback className="size-4 text-muted-foreground" />
      )}
    </div>
  )
}

function CategoriesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<CategoryItem | null>(null)
  const [toDelete, setToDelete] = useState<CategoryItem | null>(null)

  const { data, isLoading, isFetching, isError, refetch } = useCategoriesQuery(
    page,
    PAGE_SIZE,
    debouncedSearch
  )
  const deleteMutation = useDeleteCategoryMutation()

  const openDialog = (category: CategoryItem | null) => {
    setEditing(category)
    setDialogOpen(true)
  }
  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const columns: DataTableColumn<CategoryItem>[] = [
    {
      id: "category",
      header: "Category",
      cell: (c) => (
        <div className="flex items-center gap-3">
          <CategoryIcon key={c.icon_url} category={c} />
          <div className="min-w-0">
            <div className="font-medium">{c.name_en}</div>
            <div className="text-xs font-normal text-muted-foreground">
              {c.name_kh}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: "description",
      header: "Description",
      mobile: "hidden",
      cellClassName: "max-w-64 text-muted-foreground",
      cell: (c) => (
        <>
          <div className="truncate">{c.description_en || "—"}</div>
          {c.description_kh && (
            <div className="truncate text-xs">{c.description_kh}</div>
          )}
        </>
      ),
    },
    {
      id: "parent",
      header: "Parent",
      cell: (c) =>
        c.parent?.name_en ?? (
          <span className="text-muted-foreground">Top level</span>
        ),
    },
    {
      id: "slug",
      header: "Slug",
      mobile: "hidden",
      cellClassName: "max-w-48 truncate text-muted-foreground",
      cell: (c) => c.slug,
    },
    {
      id: "order",
      header: "Sort order",
      align: "right",
      cell: (c) => c.sort_order,
    },
    {
      id: "status",
      header: "Status",
      cell: (c) => <ActiveBadge active={c.is_active} />,
    },
    {
      id: "actions",
      header: "Actions",
      cell: (c) => (
        <div className="flex justify-end gap-1">
          <ActionButton
            actionType="edit"
            tooltip="Edit category"
            onClick={() => openDialog(c)}
          />
          <ActionButton
            actionType="delete"
            tooltip="Delete category"
            onClick={() => setToDelete(c)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Categories"
        description="Subjects and topics that group questions, quiz packages and learning paths."
      >
        <Button onClick={() => openDialog(null)}>
          <Plus /> Add category
        </Button>
      </PageHeader>

      <Card>
        <TableToolbar
          searchPlaceholder="Search categories"
          searchValue={search}
          onSearchChange={changeSearch}
          onRefresh={() =>
            refetch().then(() => toast.success("Categories refreshed"))
          }
          isRefreshing={isFetching}
        />
        <DataTable
          columns={columns}
          rows={data?.data ?? []}
          getRowId={(c) => c.id}
          isLoading={isLoading}
          isError={isError}
          onRetry={() => refetch()}
          searchQuery={debouncedSearch || undefined}
          onClearSearch={() => changeSearch("")}
          empty={{
            title: "No categories yet",
            description: "Add the first one to start grouping questions.",
            actionLabel: "Add category",
            onAction: () => openDialog(null),
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "categories",
          }}
        />
      </Card>

      <CategoryDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        category={editing}
      />

      <ConfirmationModal
        variant="destructive"
        title="Delete this category?"
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        description={
          <>
            <span className="font-medium text-foreground">
              {toDelete?.name_en}
            </span>{" "}
            will be deleted for good. Categories that still have subcategories,
            learning paths or questions can't be deleted.
          </>
        }
        onConfirm={() =>
          toDelete &&
          deleteMutation.mutate(toDelete.id, {
            onSuccess: () => setToDelete(null),
          })
        }
        isPending={deleteMutation.isPending}
        confirmText="Delete category"
      />
    </>
  )
}

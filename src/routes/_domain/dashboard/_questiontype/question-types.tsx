import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { Plus } from "lucide-react"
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
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import {
  useDeleteQuestionTypeMutation,
  useQuestionTypesQuery,
} from "./_hooks/useQuestiontype"
import { QuestiontypeDialog } from "./_components/QuestiontypeDialog"
import type { QuestionTypeConfigItem } from "./_types/questiontype.types"

export const Route = createFileRoute(
  "/_domain/dashboard/_questiontype/question-types"
)({
  beforeLoad: requirePermission("read:question_types"),
  component: QuestionTypesPage,
})

const PAGE_SIZE = 10

function QuestionTypesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<QuestionTypeConfigItem | null>(null)
  const [toDelete, setToDelete] = useState<QuestionTypeConfigItem | null>(null)

  const { data, isLoading, isFetching, isError, refetch } =
    useQuestionTypesQuery(page, PAGE_SIZE, debouncedSearch)
  const deleteMutation = useDeleteQuestionTypeMutation()

  const openDialog = (type: QuestionTypeConfigItem | null) => {
    setEditing(type)
    setDialogOpen(true)
  }
  const changeSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const columns: DataTableColumn<QuestionTypeConfigItem>[] = [
    {
      id: "type",
      header: "Question type",
      cell: (q) => (
        <>
          <div className="font-medium">{q.name_en}</div>
          <div className="text-xs font-normal text-muted-foreground">
            {q.name_kh}
          </div>
        </>
      ),
    },
    {
      id: "code",
      header: "Code",
      cell: (q) => <Badge>{q.code}</Badge>,
    },
    {
      id: "description",
      header: "Description",
      mobile: "hidden",
      cellClassName: "max-w-72 truncate text-muted-foreground",
      cell: (q) => q.description_en || "—",
    },
    {
      id: "order",
      header: "Sort order",
      align: "right",
      cell: (q) => q.sort_order,
    },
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
            actionType="edit"
            tooltip="Edit question type"
            onClick={() => openDialog(q)}
          />
          <ActionButton
            actionType="delete"
            tooltip="Delete question type"
            onClick={() => setToDelete(q)}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        title="Question types"
        description="The kinds of question teachers can write, such as multiple choice or matching."
      >
        <Button onClick={() => openDialog(null)}>
          <Plus /> Add question type
        </Button>
      </PageHeader>

      <Card>
        <TableToolbar
          searchPlaceholder="Search code or name"
          searchValue={search}
          onSearchChange={changeSearch}
          onRefresh={() =>
            refetch().then(() => toast.success("Question types refreshed"))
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
          empty={{
            title: "No question types yet",
            description: "Add one before anyone can write questions.",
            actionLabel: "Add question type",
            onAction: () => openDialog(null),
          }}
          pagination={{
            page,
            totalPages: data?.total_pages ?? 1,
            totalElements: data?.total_elements ?? 0,
            pageSize: PAGE_SIZE,
            onPageChange: setPage,
            itemLabel: "question types",
          }}
        />
      </Card>

      <QuestiontypeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        questiontype={editing}
      />

      <ConfirmationModal
        variant="destructive"
        title="Delete this question type?"
        open={!!toDelete}
        onOpenChange={(open) => !open && setToDelete(null)}
        description={
          <>
            <span className="font-medium text-foreground">
              {toDelete?.name_en} ({toDelete?.code})
            </span>{" "}
            will be deleted for good. This affects every question of this type.
          </>
        }
        onConfirm={() =>
          toDelete &&
          deleteMutation.mutate(toDelete.id, {
            onSuccess: () => setToDelete(null),
          })
        }
        isPending={deleteMutation.isPending}
        confirmText="Delete question type"
      />
    </>
  )
}

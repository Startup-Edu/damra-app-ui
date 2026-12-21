import { useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { CheckRow, EmptyState, FormDialog } from "@/components/ui/shared"
import { useOnChange } from "@/hooks/use-on-change"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import {
  useGradeCategoriesQuery,
  useSyncGradeCategoriesMutation,
} from "../_hooks/useGradeCategory"
import type { GradeItem } from "../_types/grade.types"

interface GradeCategoriesDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  grade: GradeItem | null
}

export function GradeCategoriesDialog({
  open,
  onOpenChange,
  grade,
}: GradeCategoriesDialogProps) {
  const [selected, setSelected] = useState<string[]>([])
  const [serverError, setServerError] = useState("")
  const categoriesQuery = useCategoriesQuery(1, 100, "", true, open)
  const assignedQuery = useGradeCategoriesQuery(grade?.id || "", open)
  const sync = useSyncGradeCategoriesMutation()

  const categories = categoriesQuery.data?.data ?? []
  const assigned = assignedQuery.data?.data

  useOnChange([open, assigned], () => {
    setSelected(assigned?.map((c) => c.id) ?? [])
    setServerError("")
  })

  // Saving replaces the whole list, so never save before it has loaded.
  const ready = !!assigned && !!categoriesQuery.data
  const failed = !ready && (categoriesQuery.isError || assignedQuery.isError)

  const handleSubmit = () => {
    if (!grade) return
    setServerError("")
    sync.mutate(
      { gradeId: grade.id, categoryIds: selected },
      {
        onSuccess: () => onOpenChange(false),
        onError: (error) => setServerError(error.message),
      }
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Categories for ${grade?.name_en ?? "this grade"}`}
      description="New questions and learning paths for this grade can only use these categories."
      onSubmit={handleSubmit}
      isDirty={
        ready &&
        (selected.length !== assigned.length ||
          assigned.some((c) => !selected.includes(c.id)))
      }
      isPending={sync.isPending}
      submitLabel="Save categories"
      submitDisabled={!ready}
      error={serverError}
    >
      {failed ? (
        <EmptyState
          variant="error"
          onAction={() => {
            categoriesQuery.refetch()
            assignedQuery.refetch()
          }}
        />
      ) : !ready ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Add categories first, then choose them here."
        />
      ) : (
        <div className="space-y-1">
          {categories.map(({ id, name_en, name_kh }) => (
            <CheckRow
              key={id}
              checked={selected.includes(id)}
              onCheckedChange={(checked) =>
                setSelected((ids) =>
                  checked ? [...ids, id] : ids.filter((other) => other !== id)
                )
              }
            >
              <span className="block font-medium">{name_en}</span>
              <span className="block text-xs text-muted-foreground">
                {name_kh}
              </span>
            </CheckRow>
          ))}
        </div>
      )}
    </FormDialog>
  )
}

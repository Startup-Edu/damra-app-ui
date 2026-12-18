import { useState } from "react"
import { useOnChange } from "@/hooks/use-on-change"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import {
  useGradeCategoriesQuery,
  useSyncGradeCategoriesMutation,
} from "../_hooks/useGradeCategory"
import type { GradeItem } from "../_types/grade.types"
import { Loader2, Layers, CheckCircle2 } from "lucide-react"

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
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([])

  const { data: categoriesResponse, isLoading: categoriesLoading } =
    useCategoriesQuery(1, 100, "", true)
  const { data: currentAssignedResponse, isLoading: assignedLoading } =
    useGradeCategoriesQuery(grade?.id || "", open && !!grade)

  const syncMutation = useSyncGradeCategoriesMutation()

  const categories = categoriesResponse?.data || []

  useOnChange([open, currentAssignedResponse], () => {
    if (open && currentAssignedResponse?.data) {
      setSelectedCategoryIds(currentAssignedResponse.data.map((c) => c.id))
    }
  })

  const toggleCategory = (catId: string) => {
    if (selectedCategoryIds.includes(catId)) {
      setSelectedCategoryIds(selectedCategoryIds.filter((id) => id !== catId))
    } else {
      setSelectedCategoryIds([...selectedCategoryIds, catId])
    }
  }

  const handleSave = () => {
    if (!grade) return
    syncMutation.mutate(
      { gradeId: grade.id, categoryIds: selectedCategoryIds },
      {
        onSuccess: (res) => {
          if (res.success) onOpenChange(false)
        },
      }
    )
  }

  const isLoading =
    categoriesLoading || assignedLoading || syncMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] w-[95vw] flex-col overflow-hidden p-0 sm:max-w-[540px]">
        <DialogHeader className="border-b p-4 pb-4">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            <DialogTitle className="text-base font-bold">
              Category Mapping for {grade?.name_en}
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs">
            Select categories allowed for this grade level. When creating
            questions under {grade?.name_en}, only assigned categories will be
            selectable.
          </DialogDescription>
        </DialogHeader>

        <div className="custom-scrollbar min-h-0 w-full flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-xs">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading assigned
              categories...
            </div>
          ) : categories.length === 0 ? (
            <div className="py-12 text-center text-xs">
              No categories found in system.
            </div>
          ) : (
            <div className="space-y-2.5">
              {categories.map((cat) => {
                const isChecked = selectedCategoryIds.includes(cat.id)
                return (
                  <div
                    key={cat.id}
                    onClick={() => toggleCategory(cat.id)}
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition-all ${
                      isChecked
                        ? "border-primary/30 bg-primary/5"
                        : "border bg-muted"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => toggleCategory(cat.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <div>
                        <span className="block text-xs font-semibold">
                          {cat.name_en}
                        </span>
                        <span className="block text-[10px]">{cat.name_kh}</span>
                      </div>
                    </div>

                    {isChecked && (
                      <Badge className="gap-1 border-primary/20 bg-primary/10 text-[10px] text-primary">
                        <CheckCircle2 className="h-3 w-3" /> Assigned
                      </Badge>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0 border-t p-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={syncMutation.isPending}
            className="!h-9 text-xs"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={syncMutation.isPending}
            className="!h-9 text-xs"
          >
            {syncMutation.isPending && (
              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
            )}
            Save Assignments ({selectedCategoryIds.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

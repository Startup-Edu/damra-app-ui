import { useState, useMemo } from "react"
import { useResetOnOpen } from "@/hooks/use-on-change"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { SearchableSelect } from "@/components/ui/shared"
import {
  useCreateQuizPackageMutation,
  useUpdateQuizPackageMutation,
} from "../_hooks/useQuizpack"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import type { QuizPackageItem } from "../_types/quizpack.types"
import { SchoolSelect } from "../../_school/_components/SchoolSelect"
import { Loader2, AlertTriangle } from "lucide-react"

interface QuizpackDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  quizpack: QuizPackageItem | null
}

export function QuizpackDialog({
  open,
  onOpenChange,
  quizpack,
}: QuizpackDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [schoolId, setSchoolId] = useState("")
  const [isFree, setIsFree] = useState(true)
  const [priceCoins, setPriceCoins] = useState<number | "">(0)
  const [questionsPerSession, setQuestionsPerSession] = useState<number | "">(
    ""
  )
  const [isActive, setIsActive] = useState(true)

  const [validationError, setValidationError] = useState("")

  const createMutation = useCreateQuizPackageMutation()
  const updateMutation = useUpdateQuizPackageMutation()

  // Fetch categories for direct standalone assignment
  const { data: categoriesResponse, isLoading: categoriesLoading } =
    useCategoriesQuery(1, 100, "", true)
  const categories = useMemo(
    () => categoriesResponse?.data ?? [],
    [categoriesResponse]
  )

  const categoryOptions = useMemo(() => {
    const sorted = [...categories].sort((a, b) =>
      (a.name_en || "").localeCompare(b.name_en || "")
    )
    return [
      {
        value: "none",
        label: "None (General Package)",
        description: "General / Unassigned",
      },
      ...sorted.map((c) => ({
        value: c.id,
        label: c.name_en,
        description: c.name_kh || undefined,
      })),
    ]
  }, [categories])

  const isEditing = !!quizpack
  const isLoading =
    createMutation.isPending || updateMutation.isPending || categoriesLoading

  useResetOnOpen(open, quizpack, () => {
    if (quizpack) {
      setTitle(quizpack.title)
      setDescription(quizpack.description || "")
      setCategoryId(quizpack.category_id || "none")
      setSchoolId(quizpack.school_id || "")
      setIsFree(quizpack.is_free)
      setPriceCoins(quizpack.price_coins)
      setQuestionsPerSession(quizpack.questions_per_session ?? "")
      setIsActive(quizpack.is_active)
    } else {
      setTitle("")
      setDescription("")
      setCategoryId("none")
      setSchoolId("")
      setIsFree(true)
      setPriceCoins(0)
      setQuestionsPerSession("")
      setIsActive(true)
    }
    setValidationError("")
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    if (!title.trim()) {
      setValidationError("Quiz package title is required")
      return
    }

    if (!isFree && (priceCoins === "" || Number(priceCoins) <= 0)) {
      setValidationError("Paid packages require a valid coin price (> 0)")
      return
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      categoryId: categoryId === "none" ? null : categoryId,
      schoolId: schoolId || null,
      isFree,
      priceCoins: isFree ? 0 : Number(priceCoins),
      questionsPerSession:
        questionsPerSession === "" ? null : Number(questionsPerSession),
      isActive,
    }

    if (isEditing && quizpack) {
      updateMutation.mutate(
        { id: quizpack.id, data: payload },
        {
          onSuccess: (res) => {
            if (res.success) onOpenChange(false)
          },
          // ApiError.message carries the first field error from the API.
          onError: (err) => setValidationError(err.message ?? "Request failed"),
        }
      )
    } else {
      createMutation.mutate(payload, {
        onSuccess: (res) => {
          if (res.success) onOpenChange(false)
        },
        // ApiError.message carries the first field error from the API.
        onError: (err) => setValidationError(err.message ?? "Request failed"),
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col overflow-hidden p-0 sm:max-w-[500px]">
        <DialogHeader className="shrink-0 border-b p-6 pb-3.5">
          <DialogTitle className="text-lg font-bold">
            {isEditing
              ? "Modify Quiz Package"
              : "Create Standalone Quiz Package"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {isEditing
              ? "Update the standalone quiz package configuration, pricing, and category alignment."
              : "Add a new standalone practice quiz package bundle."}
          </DialogDescription>
        </DialogHeader>

        <form
          id="quizpack-form"
          onSubmit={handleSubmit}
          className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6"
        >
          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quizpack-title" className="text-xs">
              Package Title <span className="text-destructive">*</span>
            </Label>
            <Input
              id="quizpack-title"
              placeholder="e.g. Grade 7 Math Practice Pack #1"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quizpack-desc" className="text-xs">
              Description
            </Label>
            <Input
              id="quizpack-desc"
              placeholder="Package details and summary..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {/* Category selection */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quizpack-category" className="text-xs">
              Category Alignment (Optional)
            </Label>
            <SearchableSelect
              id="quizpack-category"
              options={categoryOptions}
              value={categoryId}
              onChange={(val) => setCategoryId(val || "none")}
              placeholder="Select Category..."
              searchPlaceholder="Search category..."
              emptyMessage={
                categoriesLoading
                  ? "Loading categories..."
                  : "No categories found."
              }
              disabled={isLoading}
              clearable={true}
              triggerClassName="w-full"
              contentClassName="w-[var(--radix-popover-trigger-width)] min-w-[280px]"
            />
          </div>

          {/* School restriction */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quizpack-school" className="text-xs">
              School (Optional)
            </Label>
            <SchoolSelect
              id="quizpack-school"
              value={schoolId}
              onChange={(id) => setSchoolId(id)}
              selectedLabel={quizpack?.school?.name_en}
              placeholder="All schools (public package)"
              disabled={isLoading}
            />
            <p className="text-[10px] text-muted-foreground">
              Leave empty to make the package available to every student.
            </p>
          </div>

          {/* Pricing & Session Size */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quizpack-price" className="text-xs">
                Coin Price{" "}
                {!isFree && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id="quizpack-price"
                type="number"
                min={0}
                placeholder={isFree ? "0 (Free)" : "e.g. 50"}
                value={isFree ? 0 : priceCoins}
                onChange={(e) =>
                  setPriceCoins(e.target.value ? Number(e.target.value) : "")
                }
                disabled={isLoading || isFree}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="quizpack-session" className="text-xs">
                Questions / Session
              </Label>
              <Input
                id="quizpack-session"
                type="number"
                min={1}
                placeholder="System default (10)"
                value={questionsPerSession}
                onChange={(e) =>
                  setQuestionsPerSession(
                    e.target.value ? Number(e.target.value) : ""
                  )
                }
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Is Free Toggle */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
            <div className="flex flex-col gap-0.5">
              <Label htmlFor="quizpack-free" className="text-xs">
                Free Package
              </Label>
              <p className="text-[11px] text-muted-foreground">
                Free packages require 0 coin unlock payment from students.
              </p>
            </div>
            <Switch
              id="quizpack-free"
              checked={isFree}
              onCheckedChange={(val) => {
                setIsFree(val)
                if (val) setPriceCoins(0)
              }}
              disabled={isLoading}
            />
          </div>

          {/* Active Status Toggle */}
          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
            <div className="flex flex-col gap-0.5">
              <Label htmlFor="quizpack-status" className="text-xs">
                Active Status
              </Label>
              <p className="text-[11px] text-muted-foreground">
                Inactive quiz packages will be hidden from mobile package shop.
              </p>
            </div>
            <Switch
              id="quizpack-status"
              checked={isActive}
              onCheckedChange={setIsActive}
              disabled={isLoading}
            />
          </div>

          {validationError && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p className="text-xs leading-tight font-medium">
                {validationError}
              </p>
            </div>
          )}
        </form>

        <DialogFooter className="shrink-0 border-t border-border p-6 pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" form="quizpack-form" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 size-3.5 animate-spin" />}
            {isEditing ? "Save Changes" : "Create Package"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

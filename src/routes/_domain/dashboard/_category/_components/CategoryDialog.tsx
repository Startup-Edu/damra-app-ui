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
import { ImageUpload } from "@/components/ui/image-upload"
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useRootCategoriesQuery,
} from "../_hooks/useCategory"
import type { CategoryItem } from "../_types/category.types"
import { Loader2, AlertTriangle } from "lucide-react"

interface CategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: CategoryItem | null
}

export function CategoryDialog({
  open,
  onOpenChange,
  category,
}: CategoryDialogProps) {
  const [nameEn, setNameEn] = useState("")
  const [nameKh, setNameKh] = useState("")
  const [descriptionEn, setDescriptionEn] = useState("")
  const [descriptionKh, setDescriptionKh] = useState("")
  const [slug, setSlug] = useState("")
  const [iconUrl, setIconUrl] = useState("")
  const [parentId, setParentId] = useState<string>("none")
  const [isActive, setIsActive] = useState(true)
  const [sortOrder, setSortOrder] = useState<number>(0)

  const [validationError, setValidationError] = useState("")

  const createMutation = useCreateCategoryMutation()
  const updateMutation = useUpdateCategoryMutation()

  // Fetch active root categories when dialog is open
  const { data: rootCategoriesResponse, isLoading: rootsLoading } =
    useRootCategoriesQuery(open)
  const rootCategories = useMemo(
    () => rootCategoriesResponse?.data ?? [],
    [rootCategoriesResponse]
  )

  const isEditing = !!category
  const isLoading =
    createMutation.isPending || updateMutation.isPending || rootsLoading

  useResetOnOpen(open, category, () => {
    if (category) {
      setNameEn(category.name_en)
      setNameKh(category.name_kh)
      setDescriptionEn(category.description_en || "")
      setDescriptionKh(category.description_kh || "")
      setSlug(category.slug)
      setIconUrl(category.icon_url || "")
      setParentId(category.parent_id || "none")
      setIsActive(category.is_active)
      setSortOrder(category.sort_order)
    } else {
      setNameEn("")
      setNameKh("")
      setDescriptionEn("")
      setDescriptionKh("")
      setSlug("")
      setIconUrl("")
      setParentId("none")
      setIsActive(true)
      setSortOrder(0)
    }
    setValidationError("")
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    if (!nameEn.trim() || !nameKh.trim()) {
      setValidationError("Both English and Khmer names are required")
      return
    }

    const payload = {
      nameEn: nameEn.trim(),
      nameKh: nameKh.trim(),
      descriptionEn: descriptionEn.trim() || null,
      descriptionKh: descriptionKh.trim() || null,
      slug: slug.trim() || undefined,
      iconUrl: iconUrl.trim() || null,
      parentId: parentId === "none" ? null : parentId,
      isActive,
      sortOrder,
    }

    if (isEditing && category) {
      updateMutation.mutate(
        { id: category.id, data: payload },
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

  // Filter out the category itself when editing (a category cannot be its own parent)
  const parentCandidates = useMemo(() => {
    return isEditing && category
      ? rootCategories.filter((c) => c.id !== category.id)
      : rootCategories
  }, [isEditing, category, rootCategories])

  const parentOptions = useMemo(() => {
    const sorted = [...parentCandidates].sort((a, b) =>
      (a.name_en || "").localeCompare(b.name_en || "")
    )
    return [
      {
        value: "none",
        label: "None (Root Category)",
        description: "Top-level category",
      },
      ...sorted.map((c) => ({
        value: c.id,
        label: c.name_en,
        description: c.name_kh || undefined,
      })),
    ]
  }, [parentCandidates])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[540px]">
        {/* Fixed Header */}
        <DialogHeader className="shrink-0 space-y-1 border-b border-border bg-background px-6 py-4">
          <DialogTitle className="text-base font-bold">
            {isEditing ? "Modify Category" : "Create New Category"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            {isEditing
              ? "Update the category details, hierarchy associations, and status."
              : "Add a new category to organize quizzes, levels, and content."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* Scrollable Form Body */}
          <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="category-name-en"
                  className="text-[11px] font-semibold"
                >
                  English Name <span className="text-rose-500">*</span>
                </Label>
                <Input
                  id="category-name-en"
                  placeholder="e.g. Science"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="category-name-kh"
                  className="text-[11px] font-semibold"
                >
                  Khmer Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="category-name-kh"
                  placeholder="e.g. វិទ្យាសាស្ត្រ"
                  value={nameKh}
                  onChange={(e) => setNameKh(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="category-desc-en"
                  className="text-[11px] font-semibold"
                >
                  English Description
                </Label>
                <Input
                  id="category-desc-en"
                  placeholder="Science category description"
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="category-desc-kh"
                  className="text-[11px] font-semibold"
                >
                  Khmer Description
                </Label>
                <Input
                  id="category-desc-kh"
                  placeholder="ការពិពណ៌នាអំពីវិទ្យាសាស្ត្រ"
                  value={descriptionKh}
                  onChange={(e) => setDescriptionKh(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="category-parent"
                  className="text-[11px] font-semibold"
                >
                  Parent Category (Hierarchy)
                </Label>
                <SearchableSelect
                  id="category-parent"
                  options={parentOptions}
                  value={parentId}
                  onChange={(val) => setParentId(val || "none")}
                  placeholder="Select a parent..."
                  searchPlaceholder="Search parent category..."
                  emptyMessage={
                    rootsLoading
                      ? "Loading root categories..."
                      : "No parent categories found."
                  }
                  disabled={isLoading}
                  clearable={true}
                  triggerClassName="w-full"
                  contentClassName="w-[var(--radix-popover-trigger-width)] min-w-[240px]"
                />
                <p className="text-[9px] text-muted-foreground">
                  Maximum of 2 hierarchy levels allowed.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="category-sort"
                  className="text-[11px] font-semibold"
                >
                  Sort Order
                </Label>
                <Input
                  id="category-sort"
                  type="number"
                  min={0}
                  placeholder="0"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value))}
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="category-slug"
                className="text-[11px] font-semibold"
              >
                Custom Slug
              </Label>
              <Input
                id="category-slug"
                placeholder="Auto-generated if empty (e.g. science-tech)"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                disabled={isLoading}
              />
              <p className="text-[9px] text-muted-foreground">
                Must be unique, lowercase, URL-friendly.
              </p>
            </div>

            {/* Category Icon with Browser Compression */}
            <ImageUpload
              label="Category Icon"
              description="Upload icon (PNG, JPG, WebP, SVG). Automatically compressed in browser before upload."
              value={iconUrl}
              onChange={(url) => setIconUrl(url || "")}
              disabled={isLoading}
              aspectRatio="square"
              maxSizeMB={5}
              compression={{
                maxWidth: 400,
                maxHeight: 400,
                quality: 0.85,
                format: "image/webp",
              }}
            />

            <div className="mt-2 flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
              <div className="space-y-0.5">
                <Label
                  htmlFor="category-status"
                  className="text-[11px] font-semibold"
                >
                  Active Status
                </Label>
                <p className="text-[10px] text-muted-foreground">
                  Inactive categories will be hidden from mobile clients.
                </p>
              </div>
              <Switch
                id="category-status"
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
          </div>

          {/* Fixed Footer */}
          <DialogFooter className="flex shrink-0 items-center justify-end gap-2 border-t border-border bg-muted/20 px-6 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 size-3.5 animate-spin" />}
              {isEditing ? "Save Changes" : "Create Category"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

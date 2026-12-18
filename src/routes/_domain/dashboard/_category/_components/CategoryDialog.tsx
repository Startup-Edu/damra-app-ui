import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  FormDialog,
  ImageUpload,
  SearchableSelect,
} from "@/components/ui/shared"
import { useFormDraft } from "@/hooks/use-form-draft"
import { numberError } from "@/lib/validation"
import {
  useCreateCategoryMutation,
  useRootCategoriesQuery,
  useUpdateCategoryMutation,
} from "../_hooks/useCategory"
import type { CategoryItem } from "../_types/category.types"

interface CategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: CategoryItem | null
}

const toDraft = (c: CategoryItem | null) => ({
  nameEn: c?.name_en ?? "",
  nameKh: c?.name_kh ?? "",
  descriptionEn: c?.description_en ?? "",
  descriptionKh: c?.description_kh ?? "",
  slug: c?.slug ?? "",
  iconUrl: c?.icon_url ?? "",
  parentId: c?.parent_id ?? "",
  sortOrder: String(c?.sort_order ?? 0),
  isActive: c?.is_active ?? true,
})

const validate = (draft: ReturnType<typeof toDraft>) => ({
  nameEn: draft.nameEn.trim() ? undefined : "Enter the English name.",
  nameKh: draft.nameKh.trim() ? undefined : "Enter the Khmer name.",
  sortOrder: numberError(draft.sortOrder, 0),
})

export function CategoryDialog({
  open,
  onOpenChange,
  category,
}: CategoryDialogProps) {
  const { draft, errors, serverError, isDirty, set, check, onError } =
    useFormDraft(open, category, toDraft(category), validate)
  const create = useCreateCategoryMutation()
  const update = useUpdateCategoryMutation()
  const isPending = create.isPending || update.isPending

  const { data: roots, isLoading: rootsLoading } = useRootCategoriesQuery(open)
  // A category can't be its own parent.
  const parentOptions = (roots?.data ?? [])
    .filter((c) => c.id !== category?.id)
    .map((c) => ({
      value: c.id,
      label: c.name_en,
      description: c.name_kh || undefined,
    }))

  const handleSubmit = () => {
    if (!check()) return
    const data = {
      nameEn: draft.nameEn.trim(),
      nameKh: draft.nameKh.trim(),
      descriptionEn: draft.descriptionEn.trim() || null,
      descriptionKh: draft.descriptionKh.trim() || null,
      slug: draft.slug.trim() || undefined,
      iconUrl: draft.iconUrl.trim() || null,
      parentId: draft.parentId || null,
      isActive: draft.isActive,
      sortOrder: Number(draft.sortOrder),
    }
    const options = { onSuccess: () => onOpenChange(false), onError }
    if (category) update.mutate({ id: category.id, data }, options)
    else create.mutate(data, options)
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={category ? "Edit category" : "Add category"}
      description="Categories group questions, quiz packages and learning paths."
      onSubmit={handleSubmit}
      isDirty={isDirty}
      isPending={isPending}
      submitLabel={category ? "Save changes" : "Add category"}
      error={serverError}
    >
      <FieldGroup>
        <Field label="English name" required error={errors.nameEn}>
          <Input
            placeholder="Science"
            value={draft.nameEn}
            onChange={(e) => set({ nameEn: e.target.value })}
          />
        </Field>
        <Field label="Khmer name" required error={errors.nameKh}>
          <Input
            placeholder="វិទ្យាសាស្ត្រ"
            value={draft.nameKh}
            onChange={(e) => set({ nameKh: e.target.value })}
          />
        </Field>
        <Field label="English description" error={errors.descriptionEn}>
          <Input
            value={draft.descriptionEn}
            onChange={(e) => set({ descriptionEn: e.target.value })}
          />
        </Field>
        <Field label="Khmer description" error={errors.descriptionKh}>
          <Input
            value={draft.descriptionKh}
            onChange={(e) => set({ descriptionKh: e.target.value })}
          />
        </Field>
        <Field
          label="Parent category"
          hint="Leave empty for a top-level category. Two levels at most."
          error={errors.parentId}
        >
          <SearchableSelect
            options={parentOptions}
            value={draft.parentId}
            onChange={(parentId) => set({ parentId })}
            sortable="asc"
            selectedLabel={category?.parent?.name_en}
            placeholder="None (top level)"
            searchPlaceholder="Search categories"
            isLoading={rootsLoading}
          />
        </Field>
        <Field
          label="Sort order"
          hint="Lower numbers come first."
          error={errors.sortOrder}
        >
          <Input
            type="number"
            min={0}
            value={draft.sortOrder}
            onChange={(e) => set({ sortOrder: e.target.value })}
          />
        </Field>
      </FieldGroup>

      <Field
        label="Slug"
        hint="Used in links: lowercase and unique. Leave empty to make one from the English name."
        error={errors.slug}
      >
        <Input
          placeholder="science"
          value={draft.slug}
          onChange={(e) => set({ slug: e.target.value })}
        />
      </Field>

      <ImageUpload
        label="Icon"
        value={draft.iconUrl}
        onChange={(url) => set({ iconUrl: url || "" })}
        disabled={isPending}
        maxSizeMB={5}
        compression={{
          maxWidth: 400,
          maxHeight: 400,
          quality: 0.85,
          format: "image/webp",
        }}
      />

      <Field
        label="Active"
        hint="Inactive categories are hidden from students."
        orientation="horizontal"
      >
        <Switch
          checked={draft.isActive}
          onCheckedChange={(isActive) => set({ isActive })}
        />
      </Field>
    </FormDialog>
  )
}

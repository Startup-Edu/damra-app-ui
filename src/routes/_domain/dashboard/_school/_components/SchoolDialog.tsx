import { useState } from "react"
import { fieldErrors } from "@/api/client"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  FormDialog,
  ImageUpload,
  SearchableSelect,
} from "@/components/ui/shared"
import { useResetOnOpen } from "@/hooks/use-on-change"
import { CAMBODIA_PROVINCES } from "@/lib/provinces"
import { isValid } from "@/lib/validation"
import { useSaveSchoolMutation } from "../_hooks/useSchools"
import type { SchoolItem, SchoolPayload } from "../_types/school.types"

interface SchoolDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  school: SchoolItem | null
}

type Draft = Record<Exclude<keyof SchoolPayload, "isActive">, string> & {
  isActive: boolean
}
type Errors = Partial<Record<keyof Draft, string>>

const EMPTY: Draft = {
  nameEn: "",
  nameKh: "",
  province: "",
  address: "",
  contactNumber: "",
  email: "",
  website: "",
  logoUrl: "",
  isActive: true,
}

const fromSchool = (s: SchoolItem): Draft => ({
  nameEn: s.name_en,
  nameKh: s.name_kh,
  province: s.province ?? "",
  address: s.address ?? "",
  contactNumber: s.contact_number ?? "",
  email: s.email ?? "",
  website: s.website ?? "",
  logoUrl: s.logo_url ?? "",
  isActive: s.is_active,
})

const validate = (draft: Draft): Errors => {
  const errors: Errors = {}
  if (!draft.nameEn.trim()) errors.nameEn = "Enter the English name."
  if (!draft.nameKh.trim()) errors.nameKh = "Enter the Khmer name."
  if (!isValid("email", draft.email))
    errors.email = "Enter an email like office@school.edu.kh."
  if (!isValid("url", draft.website))
    errors.website = "Enter a full link that starts with https://."
  return errors
}

const PROVINCE_OPTIONS = CAMBODIA_PROVINCES.map((p) => ({ value: p, label: p }))

export function SchoolDialog({
  open,
  onOpenChange,
  school,
}: SchoolDialogProps) {
  const initial = school ? fromSchool(school) : EMPTY
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [serverError, setServerError] = useState("")
  const save = useSaveSchoolMutation()

  useResetOnOpen(open, school, () => {
    setDraft(initial)
    setErrors({})
    setServerError("")
  })

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }
  const orNull = (v: string) => v.trim() || null

  const handleSubmit = () => {
    setServerError("")
    const found = validate(draft)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const payload: SchoolPayload = {
      nameEn: draft.nameEn.trim(),
      nameKh: draft.nameKh.trim(),
      province: orNull(draft.province),
      address: orNull(draft.address),
      contactNumber: orNull(draft.contactNumber),
      email: orNull(draft.email),
      website: orNull(draft.website),
      logoUrl: orNull(draft.logoUrl),
      isActive: draft.isActive,
    }
    save.mutate(
      { id: school?.id, data: payload },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => {
          const fields = fieldErrors(err)
          if (Object.keys(fields).some((key) => key in draft)) setErrors(fields)
          else setServerError(err.message || "Failed to save school")
        },
      }
    )
  }

  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={school ? "Edit school" : "Add school"}
      description="Teachers pick their school when they sign up. Exams, contests and quiz packages can be limited to one school."
      onSubmit={handleSubmit}
      isDirty={JSON.stringify(draft) !== JSON.stringify(initial)}
      isPending={save.isPending}
      submitLabel={school ? "Save changes" : "Add school"}
      error={serverError}
    >
      <FieldGroup>
        <Field label="English name" required error={errors.nameEn}>
          <Input
            placeholder="Sisowath High School"
            value={draft.nameEn}
            onChange={(e) => set("nameEn", e.target.value)}
          />
        </Field>
        <Field label="Khmer name" required error={errors.nameKh}>
          <Input
            placeholder="វិទ្យាល័យស៊ីសុវត្ថិ"
            value={draft.nameKh}
            onChange={(e) => set("nameKh", e.target.value)}
          />
        </Field>
        <Field
          label="Province"
          hint="Names must be unique within a province."
          error={errors.province}
        >
          <SearchableSelect
            options={PROVINCE_OPTIONS}
            value={draft.province}
            onChange={(v) => set("province", v)}
            placeholder="Select a province"
            searchPlaceholder="Search provinces"
          />
        </Field>
        <Field label="Contact number" error={errors.contactNumber}>
          <Input
            type="tel"
            placeholder="023 123 456"
            value={draft.contactNumber}
            onChange={(e) => set("contactNumber", e.target.value)}
          />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input
            type="email"
            placeholder="office@school.edu.kh"
            value={draft.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </Field>
        <Field label="Website" error={errors.website}>
          <Input
            type="url"
            placeholder="https://"
            value={draft.website}
            onChange={(e) => set("website", e.target.value)}
          />
        </Field>
      </FieldGroup>

      <Field label="Address" error={errors.address}>
        <Textarea
          rows={2}
          placeholder="Street, commune, district"
          value={draft.address}
          onChange={(e) => set("address", e.target.value)}
        />
      </Field>

      <ImageUpload
        label="School logo"
        value={draft.logoUrl}
        onChange={(url) => set("logoUrl", url || "")}
        disabled={save.isPending}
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
        hint="Inactive schools are hidden from sign-up and school pickers."
        orientation="horizontal"
      >
        <Switch
          checked={draft.isActive}
          onCheckedChange={(v) => set("isActive", v)}
        />
      </Field>
    </FormDialog>
  )
}

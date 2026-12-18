import { useState } from "react"
import { AlertTriangle, Loader2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { SearchableSelect } from "@/components/ui/shared"
import { ImageUpload } from "@/components/ui/image-upload"
import { useResetOnOpen } from "@/hooks/use-on-change"
import { CAMBODIA_PROVINCES } from "@/lib/provinces"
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

const PROVINCE_OPTIONS = CAMBODIA_PROVINCES.map((p) => ({ value: p, label: p }))

export function SchoolDialog({
  open,
  onOpenChange,
  school,
}: SchoolDialogProps) {
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [error, setError] = useState("")
  const save = useSaveSchoolMutation()
  const isEditing = !!school
  const busy = save.isPending

  useResetOnOpen(open, school, () => {
    setDraft(school ? fromSchool(school) : EMPTY)
    setError("")
  })

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }))
  const orNull = (v: string) => v.trim() || null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!draft.nameEn.trim() || !draft.nameKh.trim()) {
      setError("Both English and Khmer names are required.")
      return
    }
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
        // ApiError.message carries the first field error from the API.
        onError: (err) => setError(err.message || "Failed to save school"),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[560px]">
        <DialogHeader className="shrink-0 space-y-1 border-b border-border bg-background px-6 py-4">
          <DialogTitle className="text-base font-bold">
            {isEditing ? "Edit School" : "Add School"}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Teachers pick their school when they sign up; exams, contests and
            quiz packages can be limited to one school.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-6 py-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="school-name-en"
                  className="text-[11px] font-semibold"
                >
                  English Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="school-name-en"
                  placeholder="e.g. Sisowath High School"
                  value={draft.nameEn}
                  onChange={(e) => set("nameEn", e.target.value)}
                  disabled={busy}
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="school-name-kh"
                  className="text-[11px] font-semibold"
                >
                  Khmer Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="school-name-kh"
                  placeholder="e.g. វិទ្យាល័យស៊ីសុវត្ថិ"
                  value={draft.nameKh}
                  onChange={(e) => set("nameKh", e.target.value)}
                  disabled={busy}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="school-province"
                  className="text-[11px] font-semibold"
                >
                  Province
                </Label>
                <SearchableSelect
                  id="school-province"
                  options={PROVINCE_OPTIONS}
                  value={draft.province}
                  onChange={(v) => set("province", v)}
                  placeholder="Select a province…"
                  searchPlaceholder="Search provinces…"
                  disabled={busy}
                  triggerClassName="w-full"
                  contentClassName="w-[var(--radix-popover-trigger-width)] min-w-[220px]"
                />
                <p className="text-[9px] text-muted-foreground">
                  Names must be unique within a province.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="school-phone"
                  className="text-[11px] font-semibold"
                >
                  Contact Number
                </Label>
                <Input
                  id="school-phone"
                  inputMode="tel"
                  placeholder="e.g. 023 123 456"
                  value={draft.contactNumber}
                  onChange={(e) => set("contactNumber", e.target.value)}
                  disabled={busy}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="school-email"
                  className="text-[11px] font-semibold"
                >
                  Email
                </Label>
                <Input
                  id="school-email"
                  type="email"
                  placeholder="office@school.edu.kh"
                  value={draft.email}
                  onChange={(e) => set("email", e.target.value)}
                  disabled={busy}
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="school-website"
                  className="text-[11px] font-semibold"
                >
                  Website
                </Label>
                <Input
                  id="school-website"
                  type="url"
                  placeholder="https://"
                  value={draft.website}
                  onChange={(e) => set("website", e.target.value)}
                  disabled={busy}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="school-address"
                className="text-[11px] font-semibold"
              >
                Address
              </Label>
              <Textarea
                id="school-address"
                rows={2}
                placeholder="Street, commune, district"
                value={draft.address}
                onChange={(e) => set("address", e.target.value)}
                disabled={busy}
              />
            </div>

            <ImageUpload
              label="School Logo"
              description="PNG, JPG or WebP. Compressed in the browser before upload."
              value={draft.logoUrl}
              onChange={(url) => set("logoUrl", url || "")}
              disabled={busy}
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
                  htmlFor="school-active"
                  className="text-[11px] font-semibold"
                >
                  Active
                </Label>
                <p className="text-[10px] text-muted-foreground">
                  Inactive schools are hidden from sign-up and school pickers.
                </p>
              </div>
              <Switch
                id="school-active"
                checked={draft.isActive}
                onCheckedChange={(v) => set("isActive", v)}
                disabled={busy}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p className="text-xs leading-tight font-medium">{error}</p>
              </div>
            )}
          </div>

          <DialogFooter className="flex shrink-0 items-center justify-end gap-2 border-t border-border bg-muted/20 px-6 py-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="mr-2 size-3.5 animate-spin" />}
              {isEditing ? "Save Changes" : "Create School"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

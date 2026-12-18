import { useMemo, useState } from "react"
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
import { fromLocalInput, toLocalInput } from "@/lib/datetime"
import { isSuperRole } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { useCategoriesQuery } from "../../_category/_hooks/useCategory"
import { useGradesQuery } from "../../_grade/_hooks/useGrade"
import { SchoolSelect } from "../../_school/_components/SchoolSelect"
import { useSaveExamMutation } from "../_hooks/useExams"
import {
  EXAM_STATUSES,
  EXAM_STATUS_LABEL,
  type ExamItem,
  type ExamPayload,
  type ExamStatus,
} from "../_types/exam.types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  exam: ExamItem | null
}

interface Draft {
  title: string
  description: string
  categoryId: string
  gradeId: string
  schoolId: string
  status: ExamStatus
  startTime: string
  registrationDeadline: string
  timeLimitMinutes: string
  questionsCount: string
  maxParticipants: string
  prizeDescription: string
  requiresIdentityVerification: boolean
  thumbnailUrl: string
}

const EMPTY: Draft = {
  title: "",
  description: "",
  categoryId: "",
  gradeId: "",
  schoolId: "",
  status: "UPCOMING",
  startTime: "",
  registrationDeadline: "",
  timeLimitMinutes: "60",
  questionsCount: "10",
  maxParticipants: "",
  prizeDescription: "",
  requiresIdentityVerification: false,
  thumbnailUrl: "",
}

const fromExam = (e: ExamItem): Draft => ({
  title: e.title,
  description: e.description ?? "",
  categoryId: e.category_id ?? "",
  gradeId: e.grade_id ?? "",
  schoolId: e.school_id ?? "",
  status: e.status,
  startTime: toLocalInput(e.start_time),
  registrationDeadline: toLocalInput(e.registration_deadline),
  timeLimitMinutes: String(e.time_limit_minutes),
  questionsCount: String(e.questions_count),
  maxParticipants: e.max_participants ? String(e.max_participants) : "",
  prizeDescription: e.prize_description ?? "",
  requiresIdentityVerification: e.requires_identity_verification,
  thumbnailUrl: e.thumbnail_url ?? "",
})

const STATUS_OPTIONS = EXAM_STATUSES.map((s) => ({
  value: s,
  label: EXAM_STATUS_LABEL[s],
}))

export function ExamDialog({ open, onOpenChange, exam }: Props) {
  const user = useAuthStore((s) => s.user)
  const isAdmin = isSuperRole(user)
  const [d, setD] = useState<Draft>(EMPTY)
  const [error, setError] = useState("")
  const save = useSaveExamMutation()
  const busy = save.isPending

  const { data: cats } = useCategoriesQuery(1, 100, "", false, open)
  const { data: grades } = useGradesQuery(1, 100, "", open)
  const categoryOptions = useMemo(
    () =>
      (cats?.data ?? []).map((c) => ({
        value: c.id,
        label: c.name_en,
        description: c.name_kh,
      })),
    [cats]
  )
  const gradeOptions = useMemo(
    () =>
      (grades?.data ?? []).map((g) => ({
        value: g.id,
        label: g.name_en,
        description: g.name_kh,
      })),
    [grades]
  )

  useResetOnOpen(open, exam, () => {
    setD(exam ? fromExam(exam) : EMPTY)
    setError("")
  })

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setD((x) => ({ ...x, [k]: v }))
  const frozen = !!exam?.questions_frozen

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    const startTime = fromLocalInput(d.startTime)
    const deadline = fromLocalInput(d.registrationDeadline)
    const minutes = Number(d.timeLimitMinutes)
    const count = Number(d.questionsCount)
    if (!d.title.trim()) return setError("Title is required.")
    if (!startTime) return setError("Start time is required.")
    if (deadline && deadline > startTime)
      return setError(
        "Registration deadline must be on or before the start time."
      )
    if (!Number.isInteger(minutes) || minutes < 1)
      return setError("Time limit must be at least 1 minute.")
    if (!Number.isInteger(count) || count < 1)
      return setError("Number of questions must be at least 1.")

    const payload: ExamPayload = {
      title: d.title.trim(),
      description: d.description.trim() || null,
      categoryId: d.categoryId || null,
      gradeId: d.gradeId || null,
      ...(isAdmin ? { schoolId: d.schoolId || null } : {}),
      status: d.status,
      startTime,
      registrationDeadline: deadline,
      timeLimitMinutes: minutes,
      questionsCount: count,
      maxParticipants: d.maxParticipants ? Number(d.maxParticipants) : null,
      prizeDescription: d.prizeDescription.trim() || null,
      requiresIdentityVerification: d.requiresIdentityVerification,
      thumbnailUrl: d.thumbnailUrl || null,
    }
    save.mutate(
      { id: exam?.id, data: payload },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => setError(err.message),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-160">
        <DialogHeader className="shrink-0 space-y-1 border-b border-border px-6 py-4">
          <DialogTitle className="text-base font-bold">
            {exam ? "Edit exam" : "New exam"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            Students register in the mobile app; questions are drawn from the
            category when the exam starts.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={submit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
          noValidate
        >
          <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-6 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="exam-title" className="text-[11px] font-semibold">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="exam-title"
                value={d.title}
                onChange={(e) => set("title", e.target.value)}
                disabled={busy}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="exam-desc" className="text-[11px] font-semibold">
                Description
              </Label>
              <Textarea
                id="exam-desc"
                rows={2}
                value={d.description}
                onChange={(e) => set("description", e.target.value)}
                disabled={busy}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="exam-category"
                  className="text-[11px] font-semibold"
                >
                  Category (question pool)
                </Label>
                <SearchableSelect
                  id="exam-category"
                  options={categoryOptions}
                  value={d.categoryId}
                  onChange={(v) => set("categoryId", v)}
                  placeholder="Any category"
                  disabled={busy || frozen}
                  triggerClassName="w-full"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="exam-grade"
                  className="text-[11px] font-semibold"
                >
                  Grade
                </Label>
                <SearchableSelect
                  id="exam-grade"
                  options={gradeOptions}
                  value={d.gradeId}
                  onChange={(v) => set("gradeId", v)}
                  placeholder="Select grade"
                  disabled={busy}
                  triggerClassName="w-full"
                />
                <p className="text-[9px] text-muted-foreground">
                  Students only see exams for their own grade.
                </p>
              </div>
            </div>

            {isAdmin ? (
              <div className="space-y-1.5">
                <Label
                  htmlFor="exam-school"
                  className="text-[11px] font-semibold"
                >
                  School
                </Label>
                <SchoolSelect
                  id="exam-school"
                  value={d.schoolId}
                  onChange={(id) => set("schoolId", id)}
                  selectedLabel={exam?.school?.name_en}
                  placeholder="All schools (public exam)"
                  disabled={busy}
                />
              </div>
            ) : (
              <p className="rounded-lg border border-border bg-muted/40 p-3 text-[11px] text-muted-foreground">
                This exam belongs to your school.
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="exam-start"
                  className="text-[11px] font-semibold"
                >
                  Start time <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="exam-start"
                  type="datetime-local"
                  value={d.startTime}
                  onChange={(e) => set("startTime", e.target.value)}
                  disabled={busy}
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="exam-deadline"
                  className="text-[11px] font-semibold"
                >
                  Registration deadline
                </Label>
                <Input
                  id="exam-deadline"
                  type="datetime-local"
                  value={d.registrationDeadline}
                  onChange={(e) => set("registrationDeadline", e.target.value)}
                  disabled={busy}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="exam-minutes"
                  className="text-[11px] font-semibold"
                >
                  Time limit (min)
                </Label>
                <Input
                  id="exam-minutes"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={d.timeLimitMinutes}
                  onChange={(e) => set("timeLimitMinutes", e.target.value)}
                  disabled={busy}
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="exam-count"
                  className="text-[11px] font-semibold"
                >
                  Questions
                </Label>
                <Input
                  id="exam-count"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={d.questionsCount}
                  onChange={(e) => set("questionsCount", e.target.value)}
                  disabled={busy || frozen}
                />
                {frozen && (
                  <p className="text-[9px] text-muted-foreground">
                    Locked: questions already drawn.
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="exam-max" className="text-[11px] font-semibold">
                  Max participants
                </Label>
                <Input
                  id="exam-max"
                  type="number"
                  min={1}
                  inputMode="numeric"
                  placeholder="Unlimited"
                  value={d.maxParticipants}
                  onChange={(e) => set("maxParticipants", e.target.value)}
                  disabled={busy}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="exam-status"
                  className="text-[11px] font-semibold"
                >
                  Status
                </Label>
                <SearchableSelect
                  id="exam-status"
                  options={STATUS_OPTIONS}
                  value={d.status}
                  onChange={(v) =>
                    set("status", (v || "UPCOMING") as ExamStatus)
                  }
                  clearable={false}
                  disabled={busy}
                  triggerClassName="w-full"
                />
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="exam-prize"
                  className="text-[11px] font-semibold"
                >
                  Prize
                </Label>
                <Input
                  id="exam-prize"
                  placeholder="e.g. Certificates for the top 10"
                  value={d.prizeDescription}
                  onChange={(e) => set("prizeDescription", e.target.value)}
                  disabled={busy}
                />
              </div>
            </div>

            <ImageUpload
              label="Thumbnail"
              description="Shown in the mobile exam list."
              value={d.thumbnailUrl}
              onChange={(url) => set("thumbnailUrl", url || "")}
              disabled={busy}
              aspectRatio="video"
              maxSizeMB={5}
              compression={{
                maxWidth: 1200,
                maxHeight: 675,
                quality: 0.85,
                format: "image/webp",
              }}
            />

            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
              <div className="space-y-0.5">
                <Label
                  htmlFor="exam-identity"
                  className="text-[11px] font-semibold"
                >
                  Require identity verification
                </Label>
                <p className="text-[10px] text-muted-foreground">
                  Players confirm who they are before they can answer.
                </p>
              </div>
              <Switch
                id="exam-identity"
                checked={d.requiresIdentityVerification}
                onCheckedChange={(v) => set("requiresIdentityVerification", v)}
                disabled={busy}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <p className="text-xs font-medium">{error}</p>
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
              {exam ? "Save changes" : "Create exam"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

import { useState } from "react"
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
import {
  useCreateQuestionTypeMutation,
  useUpdateQuestionTypeMutation,
} from "../_hooks/useQuestiontype"
import type { QuestionTypeConfigItem } from "../_types/questiontype.types"
import { Loader2, AlertTriangle } from "lucide-react"

interface QuestiontypeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  questiontype: QuestionTypeConfigItem | null
}

export function QuestiontypeDialog({
  open,
  onOpenChange,
  questiontype,
}: QuestiontypeDialogProps) {
  const [code, setCode] = useState("")
  const [nameEn, setNameEn] = useState("")
  const [nameKh, setNameKh] = useState("")
  const [descriptionEn, setDescriptionEn] = useState("")
  const [descriptionKh, setDescriptionKh] = useState("")
  const [iconUrl, setIconUrl] = useState("")
  const [sortOrder, setSortOrder] = useState<number>(0)
  const [isActive, setIsActive] = useState(true)

  const [validationError, setValidationError] = useState("")

  const createMutation = useCreateQuestionTypeMutation()
  const updateMutation = useUpdateQuestionTypeMutation()

  const isEditing = !!questiontype
  const isLoading = createMutation.isPending || updateMutation.isPending

  useResetOnOpen(open, questiontype, () => {
    if (questiontype) {
      setCode(questiontype.code)
      setNameEn(questiontype.name_en)
      setNameKh(questiontype.name_kh)
      setDescriptionEn(questiontype.description_en || "")
      setDescriptionKh(questiontype.description_kh || "")
      setIconUrl(questiontype.icon_url || "")
      setSortOrder(questiontype.sort_order)
      setIsActive(questiontype.is_active)
    } else {
      setCode("")
      setNameEn("")
      setNameKh("")
      setDescriptionEn("")
      setDescriptionKh("")
      setIconUrl("")
      setSortOrder(0)
      setIsActive(true)
    }
    setValidationError("")
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    if (!code.trim() || !nameEn.trim() || !nameKh.trim()) {
      setValidationError(
        "Code, English name, and Khmer name are required fields"
      )
      return
    }

    const payload = {
      code: code.trim().toUpperCase(),
      nameEn: nameEn.trim(),
      nameKh: nameKh.trim(),
      descriptionEn: descriptionEn.trim() || null,
      descriptionKh: descriptionKh.trim() || null,
      iconUrl: iconUrl.trim() || null,
      sortOrder,
      isActive,
    }

    if (isEditing && questiontype) {
      updateMutation.mutate(
        { id: questiontype.id, data: payload },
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
      <DialogContent className="custom-scrollbar max-h-[90vh] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader className="border-b pb-4">
          <DialogTitle className="text-lg font-bold">
            {isEditing ? "Modify Question Type" : "Create Question Type"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {isEditing
              ? "Update the question type schema code, display names, and icon properties."
              : "Add a new question type configuration for interactive quiz rendering."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="qtype-code" className="text-xs">
              Type Code (Identifier) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="qtype-code"
              placeholder="e.g. MCQ, FILL_BLANK, MATCHING"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={isLoading || isEditing}
              className="font-mono uppercase"
            />
            <p className="text-[11px] text-muted-foreground">
              Unique uppercase code key used in JSON schemas.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="qtype-name-en" className="text-xs">
                English Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="qtype-name-en"
                placeholder="e.g. Multiple Choice"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="qtype-name-kh" className="text-xs">
                Khmer Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="qtype-name-kh"
                placeholder="e.g. ជ្រើសរើសចម្លើយត្រូវ"
                value={nameKh}
                onChange={(e) => setNameKh(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="qtype-desc-en" className="text-xs">
                English Description
              </Label>
              <Input
                id="qtype-desc-en"
                placeholder="Description of question format"
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="qtype-desc-kh" className="text-xs">
                Khmer Description
              </Label>
              <Input
                id="qtype-desc-kh"
                placeholder="ការពិពណ៌នាអំពីទម្រង់សំណួរ"
                value={descriptionKh}
                onChange={(e) => setDescriptionKh(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="qtype-icon" className="text-xs">
                Icon URL
              </Label>
              <Input
                id="qtype-icon"
                placeholder="https://example.com/mcq-icon.svg"
                value={iconUrl}
                onChange={(e) => setIconUrl(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="qtype-sort" className="text-xs">
                Sort Order
              </Label>
              <Input
                id="qtype-sort"
                type="number"
                min={0}
                placeholder="0"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
            <div className="space-y-0.5">
              <Label htmlFor="qtype-status" className="text-xs">
                Active Status
              </Label>
              <p className="text-[11px] text-muted-foreground">
                Inactive question types cannot be chosen when authoring new
                questions.
              </p>
            </div>
            <Switch
              id="qtype-status"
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

          <DialogFooter className="border-t border-border pt-3">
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
              {isEditing ? "Save Changes" : "Create Type"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

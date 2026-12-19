import { X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
import { isBlankText, type AnswerItem } from "../../_lib/answers"

/** What every answer editor gets. `invalid` marks the boxes still empty. */
export interface ItemFieldsProps {
  /** "Answer A": names the boxes for screen readers. */
  label: string
  item: AnswerItem
  onChange: (item: AnswerItem) => void
  invalid: boolean
}

/** One answer in both languages: side by side, stacked on phones. */
export function ItemFields({
  label,
  item,
  onChange,
  invalid,
}: ItemFieldsProps) {
  return (
    <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
      <RichTextEditor
        singleLine
        aria-label={`${label}, English`}
        placeholder="English"
        value={item.en}
        onChange={(en) => onChange({ ...item, en })}
        aria-invalid={invalid && isBlankText(item.en)}
      />
      <RichTextEditor
        singleLine
        aria-label={`${label}, Khmer`}
        placeholder="Khmer"
        value={item.kh}
        onChange={(kh) => onChange({ ...item, kh })}
        aria-invalid={invalid && isBlankText(item.kh)}
      />
    </div>
  )
}

export function RemoveButton({
  label,
  disabled,
  onClick,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Remove ${label}`}
      disabled={disabled}
      onClick={onClick}
      className="text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
    >
      <X />
    </Button>
  )
}

/** The list with one item changed. */
export const replace = <T extends { id: string }>(items: T[], item: T) =>
  items.map((i) => (i.id === item.id ? item : i))

export const without = <T extends { id: string }>(items: T[], id: string) =>
  items.filter((i) => i.id !== id)

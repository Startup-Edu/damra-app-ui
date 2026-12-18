import * as React from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

/** One choice in a list where people pick several. The whole row is clickable. */
export function CheckRow({
  checked,
  onCheckedChange,
  disabled,
  children,
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <label
      data-slot="check-row"
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-120",
        checked && "bg-primary-soft",
        disabled
          ? "cursor-not-allowed text-muted-foreground"
          : "cursor-pointer",
        !disabled && !checked && "hover:bg-accent"
      )}
    >
      <Checkbox
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        disabled={disabled}
      />
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  )
}

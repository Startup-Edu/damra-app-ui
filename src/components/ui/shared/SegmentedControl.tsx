import * as React from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * Picks one of a few short choices. Looks like segmented `Tabs`; use those when
 * each choice has its own panel.
 */
export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
  size = "sm",
}: {
  /** Says what is being chosen, for screen readers. */
  label: string
  options: readonly { value: T; label: React.ReactNode }[]
  /** `null` when none of the choices applies. */
  value: T | null
  onChange: (value: T) => void
  size?: "xs" | "sm"
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-fit shrink-0 gap-1 rounded-md bg-secondary p-1"
    >
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          variant="ghost"
          size={size}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "h-7 rounded-md-inner",
            value === option.value
              ? // On the dark page, card is the same shade as the bar.
                "bg-card hover:bg-card dark:bg-foreground/15 dark:hover:bg-foreground/15"
              : "text-muted-foreground"
          )}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}

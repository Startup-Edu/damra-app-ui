import * as React from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { useFieldControl } from "@/components/ui/field"
import { cn } from "@/lib/utils"

/** Pick one of a few. Needs a `Field` around it, or an `aria-label`. */
function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  const { id, ...control } = useFieldControl(props)
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      id={id}
      aria-labelledby={id && `${id}-label`}
      className={cn("group/radio space-y-1", className)}
      {...control}
    />
  )
}

function RadioItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-item"
      className={cn(
        // The ::after area makes the 18px circle a 42px target.
        "relative flex size-4.5 shrink-0 items-center justify-center rounded-full border border-input bg-card transition-colors duration-120 group-aria-invalid/radio:border-destructive after:absolute after:-inset-3 hover:border-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 data-checked:border-primary data-checked:bg-primary",
        className
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="size-1.5 rounded-full bg-primary-foreground" />
    </RadioGroupPrimitive.Item>
  )
}

/** One choice with its text. The whole row is clickable. */
function RadioRow({
  value,
  children,
}: {
  value: string
  children: React.ReactNode
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-120 not-has-data-checked:hover:bg-accent has-data-checked:bg-primary-soft">
      <RadioItem value={value} />
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  )
}

export { RadioGroup, RadioItem, RadioRow }

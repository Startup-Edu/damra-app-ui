import * as React from "react"
import { CircleAlert } from "lucide-react"

import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface FieldControlProps {
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
  "aria-required"?: React.AriaAttributes["aria-required"]
}

const FieldContext = React.createContext<FieldControlProps | null>(null)

/**
 * Called by every form control: fills in the id, hint, error and required state
 * of the `Field` around it. Anything passed to the control itself wins.
 */
export function useFieldControl<P extends object>(
  props: P
): P & FieldControlProps {
  return { ...React.useContext(FieldContext), ...props }
}

/** Text of a TanStack Form / Zod error, whichever shape it comes in. */
function errorText(error: unknown): React.ReactNode {
  if (Array.isArray(error)) return errorText(error.find(Boolean))
  if (error && typeof error === "object" && "message" in error)
    return String(error.message)
  return error as React.ReactNode
}

export interface FieldProps {
  label: React.ReactNode
  /** Shown under the control until there is an error. */
  hint?: React.ReactNode
  /** Message, error object, or a form library's list (the first one shows). */
  error?: unknown
  required?: boolean
  /** `horizontal` is a soft row with the control at its end: switches, checkboxes. */
  orientation?: "vertical" | "horizontal"
  /** Only needed when something outside the field points at the control. */
  id?: string
  className?: string
  children: React.ReactNode
}

/**
 * Standard form field: label, control, hint and error, linked for screen
 * readers. Takes one control (Input, Textarea, RichTextEditor, SelectTrigger, SearchableSelect,
 * Checkbox, Switch, DateRangePicker).
 */
export function Field({
  label,
  hint,
  error,
  required,
  orientation = "vertical",
  id: idProp,
  className,
  children,
}: FieldProps) {
  const autoId = React.useId()
  const id = idProp ?? autoId
  const message = errorText(error)
  const describedBy = message ? `${id}-error` : hint ? `${id}-hint` : undefined
  const control = React.useMemo(
    () => ({
      id,
      "aria-describedby": describedBy,
      "aria-invalid": message ? true : undefined,
      "aria-required": required || undefined,
    }),
    [id, describedBy, message, required]
  )

  const labelNode = (
    <Label id={`${id}-label`} htmlFor={id}>
      {label}
      {required && (
        <span aria-hidden className="text-destructive">
          *
        </span>
      )}
    </Label>
  )
  const note = message ? (
    <p
      id={`${id}-error`}
      role="alert"
      className="flex items-start gap-1.5 text-xs text-destructive"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
      {message}
    </p>
  ) : hint ? (
    <p id={`${id}-hint`} className="text-xs text-muted-foreground">
      {hint}
    </p>
  ) : null

  return (
    <FieldContext value={control}>
      {orientation === "horizontal" ? (
        <div
          data-slot="field"
          className={cn(
            // As wide and as round as an input, so the text lines up with theirs.
            "flex items-center justify-between gap-4 rounded-md bg-muted px-3 py-2.5",
            className
          )}
        >
          <div className="min-w-0 space-y-0.5">
            {labelNode}
            {note}
          </div>
          {children}
        </div>
      ) : (
        <div
          data-slot="field"
          className={cn("flex min-w-0 flex-col gap-1.5", className)}
        >
          {labelNode}
          {children}
          {note}
        </div>
      )}
    </FieldContext>
  )
}

/** Fields side by side from tablet up, stacked on phones. */
export function FieldGroup({
  columns = 2,
  className,
  ...props
}: React.ComponentProps<"div"> & { columns?: 1 | 2 | 3 }) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "grid gap-4",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-3",
        className
      )}
      {...props}
    />
  )
}

/** Titled group of related fields. Spacing separates groups, not boxes. */
export function FieldSet({
  legend,
  description,
  className,
  children,
  ...props
}: React.ComponentProps<"fieldset"> & {
  legend: React.ReactNode
  description?: React.ReactNode
}) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn("min-w-0 space-y-4", className)}
      {...props}
    >
      <legend className="text-sm font-semibold">{legend}</legend>
      {description && (
        <p className="-mt-3 text-sm text-muted-foreground">{description}</p>
      )}
      {children}
    </fieldset>
  )
}

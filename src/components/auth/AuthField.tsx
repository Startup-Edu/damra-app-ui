import { useId, useState } from "react"
import type { ComponentProps, ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Eye, EyeOff, LockKeyhole } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

interface AuthFieldProps extends Omit<
  ComponentProps<typeof Input>,
  "className"
> {
  label: ReactNode
  /** Leading icon inside the control. */
  icon?: LucideIcon
  /** Helper text under the control. */
  hint?: ReactNode
  /** Rendered at the end of the label row, e.g. "Forgot password?". */
  headerAction?: ReactNode
  /** Rendered at the end of the control, e.g. the password reveal button. */
  trailing?: ReactNode
  inputClassName?: string
}

/** One text field: label row + icon-prefixed 44px control + optional hint. */
export function AuthField({
  label,
  icon: Icon,
  hint,
  headerAction,
  trailing,
  inputClassName,
  id,
  ...props
}: AuthFieldProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const hintId = `${fieldId}-hint`

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={fieldId} className="ml-1 text-sm font-medium">
          {label}
        </Label>
        {headerAction}
      </div>
      <div className="group relative">
        {Icon && (
          <Icon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
          />
        )}
        <Input
          id={fieldId}
          aria-describedby={hint ? hintId : undefined}
          className={cn(
            "h-11 rounded-lg pr-4 transition-all",
            Icon ? "pl-10.5" : "pl-3",
            trailing && "pr-11",
            inputClassName
          )}
          {...props}
        />
        {trailing && (
          <div className="absolute top-1/2 right-2.5 -translate-y-1/2">
            {trailing}
          </div>
        )}
      </div>
      {hint && (
        <p id={hintId} className="text-[11px] text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

type PasswordFieldProps = Omit<
  AuthFieldProps,
  "icon" | "trailing" | "inputClassName" | "type"
>

/** Password field with the show/hide control every auth form needs. */
export function PasswordField({
  autoComplete = "current-password",
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <AuthField
      {...props}
      icon={LockKeyhole}
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      inputClassName="pr-11"
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="rounded-md p-1.5 text-muted-foreground transition-[color,transform] duration-160 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none active:scale-[0.92]"
        >
          {visible ? (
            <EyeOff className="size-4" aria-hidden />
          ) : (
            <Eye className="size-4" aria-hidden />
          )}
        </button>
      }
    />
  )
}

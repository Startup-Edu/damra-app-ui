import { useState } from "react"
import type { ComponentProps, ReactNode } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

interface PasswordFieldProps extends Omit<
  ComponentProps<typeof Input>,
  "type" | "className"
> {
  label: string
  error?: string
  /** At the end of the label row, e.g. "Forgot password?". */
  action?: ReactNode
}

/** Password with a button that shows what was typed. */
export function PasswordField({
  label,
  error,
  action,
  id,
  ...props
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <Field id={id} label={label} error={error}>
        <div className="relative">
          <Input
            {...props}
            type={visible ? "text" : "password"}
            className="pr-11"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            className="absolute top-1/2 right-0.5 -translate-y-1/2 text-muted-foreground"
          >
            {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          </Button>
        </div>
      </Field>
      {action && <div className="absolute top-0 right-0">{action}</div>}
    </div>
  )
}

import type { ReactNode } from "react"
import { AlertTriangle, Info } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { cn } from "@/lib/utils"

export type AuthAlertTone = "error" | "warning"

interface AuthAlertProps {
  /** `error` = failed submit; `warning` = account not ready yet. */
  tone?: AuthAlertTone
  title?: string
  /** Optional control below the message (e.g. "Resend verification email"). */
  action?: ReactNode
  className?: string
  children: ReactNode
}

/**
 * The one inline message used by every auth form. Errors are announced as
 * `role="alert"`; warnings (account-state refusals) as `role="status"` so they
 * don't interrupt the user before they act.
 */
export function AuthAlert({
  tone = "error",
  title,
  action,
  className,
  children,
}: AuthAlertProps) {
  const Icon = tone === "error" ? AlertTriangle : Info
  return (
    <Alert
      variant={tone === "error" ? "destructive" : "default"}
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "grid-cols-[auto_1fr] items-start gap-x-2.5 rounded-lg p-3 text-xs",
        tone === "warning" &&
          "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100",
        className
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="space-y-1.5">
        {title && (
          <AlertTitle className="text-xs font-semibold">{title}</AlertTitle>
        )}
        <AlertDescription
          className={cn(
            "text-xs",
            tone === "error"
              ? "text-destructive/90"
              : "text-amber-900/90 dark:text-amber-100/90"
          )}
        >
          {children}
        </AlertDescription>
        {action && <div className="pt-0.5">{action}</div>}
      </div>
    </Alert>
  )
}

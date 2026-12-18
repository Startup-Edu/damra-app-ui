import { CheckCircle2, XCircle } from "lucide-react"
import { passwordChecks } from "@/lib/password"

const LABELS: Record<keyof ReturnType<typeof passwordChecks>, string> = {
  length: "8+ characters",
  uppercase: "Uppercase letter",
  lowercase: "Lowercase letter",
  number: "Number",
  special: "Special character",
}

export function PasswordChecklist({ password }: { password: string }) {
  if (!password) return null
  const checks = passwordChecks(password)
  return (
    <ul
      aria-label="Password requirements"
      className="grid grid-cols-1 gap-x-4 gap-y-1 rounded-lg border border-border/70 bg-muted/20 p-3 sm:grid-cols-2"
    >
      {(Object.keys(LABELS) as Array<keyof typeof LABELS>).map((k) => (
        <li key={k} className="flex items-center gap-1.5 text-xs">
          {checks[k] ? (
            <CheckCircle2
              className="size-3.5 shrink-0 text-emerald-500"
              aria-hidden
            />
          ) : (
            <XCircle
              className="size-3.5 shrink-0 text-muted-foreground/40"
              aria-hidden
            />
          )}
          <span
            className={
              checks[k]
                ? "font-medium text-foreground"
                : "text-muted-foreground"
            }
          >
            {LABELS[k]}
            <span className="sr-only">
              {checks[k] ? " — met" : " — not met"}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

import { Check, Circle } from "lucide-react"
import { passwordChecks } from "@/lib/password"

const LABELS: Record<keyof ReturnType<typeof passwordChecks>, string> = {
  length: "8+ characters",
  uppercase: "Uppercase letter",
  lowercase: "Lowercase letter",
  number: "Number",
  special: "Special character",
}

export function PasswordChecklist({ password }: { password: string }) {
  const checks = passwordChecks(password)
  return (
    <ul
      aria-label="Password requirements"
      className="grid gap-x-4 gap-y-1 sm:grid-cols-2"
    >
      {(Object.keys(LABELS) as Array<keyof typeof LABELS>).map((k) => (
        <li key={k} className="flex items-center gap-1.5 text-xs">
          {checks[k] ? (
            <Check className="size-3.5 shrink-0 text-success" aria-hidden />
          ) : (
            <Circle
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden
            />
          )}
          <span
            className={checks[k] ? "text-foreground" : "text-muted-foreground"}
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

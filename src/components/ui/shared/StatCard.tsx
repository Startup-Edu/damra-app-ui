import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface StatCardProps {
  label: React.ReactNode
  value: React.ReactNode
  /** One short line of context: "of 48 registered". */
  hint?: React.ReactNode
  icon?: LucideIcon
  /** Colours the value; the label or hint must say the same in words. */
  tone?: "default" | "success" | "warning" | "destructive"
  loading?: boolean
  /** `soft` is for use inside a card, sheet or dialog. */
  variant?: "card" | "soft"
  className?: string
}

const TONES = {
  default: "",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
}

/** One number with its name. Put several in a `StatGrid`. */
export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
  loading = false,
  variant = "card",
  className,
}: StatCardProps) {
  return (
    <div
      data-slot="stat-card"
      aria-busy={loading || undefined}
      className={cn(
        "min-w-0 rounded-lg p-4",
        variant === "card" ? "bg-card" : "bg-muted",
        className
      )}
    >
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {Icon && <Icon aria-hidden className="size-4 shrink-0" />}
        {label}
      </p>
      {loading ? (
        <Skeleton className="mt-2 h-6 w-20" />
      ) : (
        <p
          className={cn(
            "mt-1 text-xl font-semibold wrap-break-word tabular-nums",
            TONES[tone]
          )}
        >
          {value}
        </p>
      )}
      {hint && !loading && (
        <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>
      )}
    </div>
  )
}

/** Two tiles per row on phones (an odd last one fills its row), then as many as fit. */
export function StatGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] max-sm:[&>:last-child:nth-child(odd)]:col-span-2",
        className
      )}
      {...props}
    />
  )
}

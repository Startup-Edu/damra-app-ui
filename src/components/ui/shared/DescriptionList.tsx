import * as React from "react"

import { cn } from "@/lib/utils"

/** Label / value pairs on detail pages, sheets and review dialogs. */
export function DescriptionList({
  columns = 2,
  className,
  ...props
}: React.ComponentProps<"dl"> & { columns?: 1 | 2 | 3 }) {
  return (
    <dl
      data-slot="description-list"
      className={cn(
        "grid gap-x-6 gap-y-4",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        className
      )}
      {...props}
    />
  )
}

/** Empty values show a dash, so a missing value never looks like a bug. */
export function DescriptionItem({
  label,
  children,
  className,
}: {
  label: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  const empty = children === undefined || children === null || children === ""
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-sm wrap-break-word">
        {empty ? (
          <span className="text-muted-foreground">
            <span aria-hidden>—</span>
            <span className="sr-only">Not set</span>
          </span>
        ) : (
          children
        )}
      </dd>
    </div>
  )
}

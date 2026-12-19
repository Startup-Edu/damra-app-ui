import * as React from "react"

import { cn } from "@/lib/utils"

/** Initials in a circle. Decorative: the name is always written next to it. */
export function Avatar({
  name,
  className,
  ...props
}: React.ComponentProps<"div"> & { name: string }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)

  return (
    <div
      data-slot="avatar"
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-muted-foreground uppercase",
        className
      )}
      {...props}
    >
      {initials}
    </div>
  )
}

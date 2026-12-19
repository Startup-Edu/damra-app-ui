import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Scroll area between a fixed header and footer. A line appears on the edge
 * that has more content behind it, and only then.
 */
export function ScrollBody({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [edges, setEdges] = React.useState({ above: false, below: false })

  const update = React.useCallback(() => {
    const el = ref.current
    if (!el) return
    const above = el.scrollTop > 0
    const below = el.scrollTop + el.clientHeight < el.scrollHeight - 1
    setEdges((prev) =>
      prev.above === above && prev.below === below ? prev : { above, below }
    )
  }, [])

  // Content can grow without a scroll event: errors appearing, data loading.
  React.useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    for (const child of el.children) observer.observe(child)
    return () => observer.disconnect()
  }, [update])

  const scrolls = edges.above || edges.below

  return (
    <div
      ref={ref}
      onScroll={update}
      // Keyboard users must be able to scroll content that has nothing to focus.
      tabIndex={scrolls ? 0 : undefined}
      role={scrolls ? "group" : undefined}
      aria-label={scrolls ? "Scrollable content" : undefined}
      className={cn(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain border-y border-transparent focus-visible:-outline-offset-2",
        edges.above && "border-t-border",
        edges.below && "border-b-border",
        className
      )}
      {...props}
    >
      <div>{children}</div>
    </div>
  )
}

import * as React from "react"

export interface HighlightSearchProps {
  text: string
  query: string
  className?: string
}

/** Text with the parts that match the search marked. */
export function HighlightSearch({
  text,
  query,
  className,
}: HighlightSearchProps) {
  if (!text) return null

  const trimmed = query.trim()
  if (!trimmed) return <span className={className}>{text}</span>

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const parts = text.split(new RegExp(`(${escaped})`, "gi"))

  return (
    <span className={className}>
      {parts.map((part, index) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={index}
            className="rounded-[2px] bg-warning-soft font-semibold text-inherit"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        )
      )}
    </span>
  )
}

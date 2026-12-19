import * as React from "react"
import {
  CircleAlert,
  FilterX,
  Inbox,
  Plus,
  RefreshCw,
  RotateCcw,
  SearchX,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

interface Preset {
  icon: LucideIcon
  title: string
  description?: string
  action?: string
  actionIcon: LucideIcon
}

const PRESETS: Record<"empty" | "search" | "filter" | "error", Preset> = {
  empty: {
    icon: Inbox,
    title: "Nothing here yet",
    actionIcon: Plus,
  },
  search: {
    icon: SearchX,
    title: "No results",
    description: "Check the spelling or try another word.",
    action: "Clear search",
    actionIcon: RotateCcw,
  },
  filter: {
    icon: FilterX,
    title: "No matches",
    description: "Nothing matches these filters.",
    action: "Reset filters",
    actionIcon: RotateCcw,
  },
  error: {
    icon: CircleAlert,
    title: "Couldn't load this",
    description: "Check your connection and try again.",
    action: "Try again",
    actionIcon: RefreshCw,
  },
}

export interface EmptyStateProps {
  /**
   * `empty`: there is no data yet. `search` / `filter`: there is, but none
   * matches. `error`: it could not be loaded.
   */
  variant?: keyof typeof PRESETS
  title?: React.ReactNode
  description?: React.ReactNode
  /** Named in the title of the `search` variant. */
  searchQuery?: string
  icon?: LucideIcon
  actionLabel?: string
  actionIcon?: LucideIcon
  onAction?: () => void
  /** Same as `onAction`; reads better for clearing a search or filters. */
  onClear?: () => void
  className?: string
}

/** What a list, table or panel shows when it has nothing to show. */
export function EmptyState({
  variant = "empty",
  title,
  description,
  searchQuery,
  icon,
  actionLabel,
  actionIcon,
  onAction,
  onClear,
  className,
}: EmptyStateProps) {
  const preset = PRESETS[variant]
  const Icon = icon ?? preset.icon
  const ActionIcon = actionIcon ?? preset.actionIcon
  const action = onAction ?? onClear
  const label = actionLabel ?? preset.action
  const text = description ?? preset.description

  return (
    <div
      data-slot="empty-state"
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex flex-col items-center justify-center px-6 py-12 text-center whitespace-normal",
        className
      )}
    >
      <Icon
        aria-hidden
        className={cn(
          "mb-3 size-6",
          variant === "error" ? "text-destructive" : "text-subtle-foreground"
        )}
      />
      <p className="text-sm font-medium">
        {title ??
          (variant === "search" && searchQuery
            ? `No results for “${searchQuery}”`
            : preset.title)}
      </p>
      {text && (
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p>
      )}
      {action && label && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={action}
          className="mt-4"
        >
          <ActionIcon />
          {label}
        </Button>
      )}
    </div>
  )
}

/** The same thing as a full-width table row. `DataTable` already does this. */
export function EmptyStateRow({
  colSpan,
  ...props
}: EmptyStateProps & { colSpan: number }) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="p-0">
        <EmptyState {...props} />
      </TableCell>
    </TableRow>
  )
}

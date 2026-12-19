import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { DataTablePagination } from "./DataTablePagination"
import { EmptyState, EmptyStateRow, type EmptyStateProps } from "./EmptyState"

export interface DataTableColumn<T> {
  /** Stable key. `actions` is special: no label, and the card's top corner on phones. */
  id: string
  header: React.ReactNode
  cell: (row: T) => React.ReactNode
  /** `right` for numbers, so digits line up. */
  align?: "left" | "right"
  /**
   * On phones each row is a card: the `title` column (default: the first one)
   * heads it, `hidden` columns are left out, the rest become label and value.
   */
  mobile?: "title" | "hidden"
  headClassName?: string
  cellClassName?: string
  /** Placeholder while loading; defaults to a text line. */
  skeleton?: React.ReactNode
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowId: (row: T) => string
  isLoading?: boolean
  isError?: boolean
  onRetry?: () => void
  /** Active search term: switches the empty state to "no results for …". */
  searchQuery?: string
  onClearSearch?: () => void
  /** Filters are set: an empty list then offers to reset them. */
  isFiltered?: boolean
  onResetFilters?: () => void
  empty?: {
    title: string
    description?: string
    actionLabel?: string
    actionIcon?: LucideIcon
    onAction?: () => void
  }
  pagination?: {
    page: number
    totalPages: number
    totalElements: number
    pageSize: number
    onPageChange: (page: number) => void
    itemLabel?: string
  }
  /** Opens the row. The title cell becomes a button, so keyboards can too. */
  onRowClick?: (row: T) => void
  skeletonRows?: number
}

/** Clicks on a control inside a row belong to that control, not to the row. */
const isControlClick = (e: React.MouseEvent) =>
  !!(e.target as Element).closest("a,button,input,label,[role=menuitem]")

/**
 * Standard list: a table from tablet up, cards on phones, with loading, error,
 * empty and no-results states and pagination. Pair it with `TableToolbar`
 * inside a `Card`.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowId,
  isLoading,
  isError,
  onRetry,
  searchQuery,
  onClearSearch,
  isFiltered,
  onResetFilters,
  empty,
  pagination,
  onRowClick,
  skeletonRows = 5,
}: DataTableProps<T>) {
  const isMobile = useIsMobile()
  const titleColumn = columns.find((c) => c.mobile === "title") ?? columns[0]
  const skeletons = Array.from({ length: skeletonRows })

  let state: EmptyStateProps | null = null
  if (!isLoading) {
    if (isError) state = { variant: "error", onAction: onRetry }
    else if (rows.length > 0) state = null
    else if (searchQuery)
      state = { variant: "search", searchQuery, onClear: onClearSearch }
    else if (isFiltered) state = { variant: "filter", onClear: onResetFilters }
    else state = { variant: "empty", ...empty }
  }

  const renderCell = (column: DataTableColumn<T>, row: T) =>
    onRowClick && column === titleColumn ? (
      <button
        type="button"
        onClick={() => onRowClick(row)}
        className="block max-w-full rounded-xs text-left"
      >
        {column.cell(row)}
      </button>
    ) : (
      column.cell(row)
    )

  const rowProps = (row: T) =>
    onRowClick && {
      className: "cursor-pointer",
      onClick: (e: React.MouseEvent) => {
        if (!isControlClick(e)) onRowClick(row)
      },
    }

  const table = (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((c) => (
            <TableHead
              key={c.id}
              className={cn(
                c.align === "right" && "text-right",
                c.headClassName
              )}
            >
              {c.id === "actions" ? (
                <span className="sr-only">Actions</span>
              ) : (
                c.header
              )}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          skeletons.map((_, i) => (
            <TableRow key={i}>
              {columns.map((c) => (
                <TableCell key={c.id} className={c.cellClassName}>
                  {c.skeleton ?? <Skeleton className="h-4 w-24" />}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : state ? (
          <EmptyStateRow colSpan={columns.length} {...state} />
        ) : (
          rows.map((row) => (
            <TableRow key={getRowId(row)} {...rowProps(row)}>
              {columns.map((c) => (
                <TableCell
                  key={c.id}
                  className={cn(
                    c.align === "right" && "text-right tabular-nums",
                    c.id === "actions" && "text-right",
                    c.cellClassName
                  )}
                >
                  {renderCell(c, row)}
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  )

  const actions = columns.find((c) => c.id === "actions")
  const details = columns.filter(
    (c) => c !== titleColumn && c !== actions && c.mobile !== "hidden"
  )

  const cards = state ? (
    <EmptyState {...state} />
  ) : (
    <ul className="divide-y divide-border/60">
      {isLoading
        ? skeletons.map((_, i) => (
            <li key={i} className="space-y-3 px-4 py-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-56" />
            </li>
          ))
        : rows.map((row) => (
            <li key={getRowId(row)} {...rowProps(row)}>
              <div className="space-y-2 px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 self-center font-medium">
                    {renderCell(titleColumn, row)}
                  </div>
                  {actions && (
                    <div className="-mr-2 shrink-0">{actions.cell(row)}</div>
                  )}
                </div>
                {details.length > 0 && (
                  <dl className="space-y-1.5">
                    {details.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-baseline justify-between gap-4"
                      >
                        <dt className="shrink-0 text-xs text-muted-foreground">
                          {c.header}
                        </dt>
                        <dd className="min-w-0 text-right wrap-break-word tabular-nums">
                          {c.cell(row)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </li>
          ))}
    </ul>
  )

  return (
    <div data-slot="data-table" aria-busy={isLoading || undefined}>
      {isMobile ? cards : table}
      {pagination && !isLoading && !state && (
        <DataTablePagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalElements={pagination.totalElements}
          pageSize={pagination.pageSize}
          onPageChange={pagination.onPageChange}
          itemLabel={pagination.itemLabel}
        />
      )}
    </div>
  )
}

import * as React from "react"
import type { LucideIcon } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { TableEmptyStateRow } from "./TableEmptyState"
import { DataTablePagination } from "./DataTablePagination"

export interface DataTableColumn<T> {
  /** Stable key (also used as React key). */
  id: string
  header: React.ReactNode
  cell: (row: T) => React.ReactNode
  headClassName?: string
  cellClassName?: string
  /** Placeholder while loading; defaults to a text-line skeleton. */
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
  onRowClick?: (row: T) => void
  skeletonRows?: number
}

/**
 * Standard list table: loading skeletons, error / empty / no-results states and
 * pagination, built from the shared table primitives. Pair it with
 * `TableToolbar` inside a `Card` (see the Schools page).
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
  empty,
  pagination,
  onRowClick,
  skeletonRows = 5,
}: DataTableProps<T>) {
  const colSpan = columns.length

  let body: React.ReactNode
  if (isLoading) {
    body = Array.from({ length: skeletonRows }).map((_, i) => (
      <TableRow key={`skeleton-${i}`}>
        {columns.map((c) => (
          <TableCell key={c.id} className={c.cellClassName}>
            {c.skeleton ?? <Skeleton className="h-4 w-24" />}
          </TableCell>
        ))}
      </TableRow>
    ))
  } else if (isError) {
    body = (
      <TableEmptyStateRow
        colSpan={colSpan}
        variant="error"
        onAction={onRetry}
      />
    )
  } else if (rows.length === 0) {
    body = searchQuery ? (
      <TableEmptyStateRow
        colSpan={colSpan}
        variant="search"
        searchQuery={searchQuery}
        onClear={onClearSearch}
      />
    ) : (
      <TableEmptyStateRow
        colSpan={colSpan}
        variant="empty"
        title={empty?.title}
        description={empty?.description}
        actionLabel={empty?.actionLabel}
        actionIcon={empty?.actionIcon}
        onAction={empty?.onAction}
      />
    )
  } else {
    body = rows.map((row) => (
      <TableRow
        key={getRowId(row)}
        className={cn(onRowClick && "cursor-pointer")}
        onClick={onRowClick ? () => onRowClick(row) : undefined}
      >
        {columns.map((c) => (
          <TableCell key={c.id} className={c.cellClassName}>
            {c.cell(row)}
          </TableCell>
        ))}
      </TableRow>
    ))
  }

  return (
    <>
      <div className="relative w-full overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {columns.map((c) => (
                <TableHead key={c.id} className={c.headClassName}>
                  {c.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>{body}</TableBody>
        </Table>
      </div>
      {pagination && !isLoading && !isError && rows.length > 0 && (
        <DataTablePagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalElements={pagination.totalElements}
          pageSize={pagination.pageSize}
          onPageChange={pagination.onPageChange}
          itemLabel={pagination.itemLabel}
        />
      )}
    </>
  )
}

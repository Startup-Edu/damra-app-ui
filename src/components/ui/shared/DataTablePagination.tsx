import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

export interface DataTablePaginationProps {
  page?: number
  currentPage?: number
  totalPages: number
  totalElements?: number
  totalItems?: number
  limit?: number
  pageSize?: number
  onPageChange: (page: number) => void
  entityLabel?: string
  itemLabel?: string
  itemName?: string
  className?: string
}

export function DataTablePagination({
  page,
  currentPage,
  totalPages,
  totalElements,
  totalItems,
  limit,
  pageSize,
  onPageChange,
  entityLabel,
  itemLabel,
  itemName,
  className,
}: DataTablePaginationProps) {
  const activePage = Number(page ?? currentPage ?? 1) || 1
  const activeLimit = Number(limit ?? pageSize ?? 10) || 10
  const rawTotal = totalElements ?? totalItems
  const activeTotal = rawTotal !== undefined ? Number(rawTotal) || 0 : undefined
  const activeLabel = entityLabel || itemLabel || itemName || "records"
  const safeTotalPages = Math.max(1, Number(totalPages) || 1)

  if (safeTotalPages <= 1 && (activeTotal === undefined || activeTotal <= 0)) {
    return null
  }

  const startRecord =
    activeTotal !== undefined
      ? activeTotal > 0
        ? (activePage - 1) * activeLimit + 1
        : 0
      : (activePage - 1) * activeLimit + 1

  const endRecord =
    activeTotal !== undefined
      ? Math.min(activePage * activeLimit, activeTotal)
      : activePage * activeLimit

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages: (number | "ellipsis-start" | "ellipsis-end")[] = []

    for (let p = 1; p <= safeTotalPages; p++) {
      if (p === 1 || p === safeTotalPages || Math.abs(p - activePage) <= 1) {
        pages.push(p)
      } else if (p === 2 && activePage > 3) {
        if (!pages.includes("ellipsis-start")) {
          pages.push("ellipsis-start")
        }
      } else if (p === safeTotalPages - 1 && activePage < safeTotalPages - 2) {
        if (!pages.includes("ellipsis-end")) {
          pages.push("ellipsis-end")
        }
      }
    }

    return pages
  }

  const pageNumbers = getPageNumbers()

  return (
    <nav
      aria-label="Pagination"
      data-slot="data-table-pagination"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-t border-border/60 px-4 py-3 text-sm sm:px-5",
        className
      )}
    >
      <p className="text-muted-foreground tabular-nums" aria-live="polite">
        {activeTotal !== undefined
          ? `${startRecord}–${endRecord} of ${activeTotal} ${activeLabel}`
          : `Page ${activePage} of ${safeTotalPages}`}
      </p>

      {safeTotalPages > 1 && (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onPageChange(activePage - 1)}
            disabled={activePage <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft />
          </Button>
          <div className="hidden items-center gap-1 sm:flex">
            {pageNumbers.map((item) =>
              typeof item === "number" ? (
                <Button
                  key={item}
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onPageChange(item)}
                  aria-label={`Page ${item}`}
                  aria-current={item === activePage ? "page" : undefined}
                  className={cn(
                    "tabular-nums",
                    item === activePage
                      ? "bg-primary-soft text-primary-text hover:bg-primary-soft"
                      : "text-muted-foreground"
                  )}
                >
                  {item}
                </Button>
              ) : (
                <span
                  key={item}
                  aria-hidden
                  className="w-6 text-center text-muted-foreground"
                >
                  …
                </span>
              )
            )}
          </div>
          <span className="px-2 tabular-nums sm:hidden">
            {activePage} / {safeTotalPages}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => onPageChange(activePage + 1)}
            disabled={activePage >= safeTotalPages}
            aria-label="Next page"
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </nav>
  )
}

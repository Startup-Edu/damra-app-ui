import * as React from "react"
import { ListFilter, RefreshCw } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SearchInput } from "@/components/ui/search-input"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"

export interface TableToolbarProps {
  searchValue?: string
  /** Leave out to hide the search box. */
  onSearchChange?: (value: string) => void
  searchPlaceholder?: string
  /** Filter controls. Inline from tablet up, in a sheet on phones. */
  filters?: React.ReactNode
  /** How many filters are set: shows the count and the reset button. */
  activeFilterCount?: number
  onResetFilters?: () => void
  /** Secondary actions for the whole list, such as export. */
  actions?: React.ReactNode
  onRefresh?: () => void
  isRefreshing?: boolean
  className?: string
}

/** Search, filters and list actions. First child of the card that holds a table. */
export function TableToolbar({
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search",
  filters,
  activeFilterCount = 0,
  onResetFilters,
  actions,
  onRefresh,
  isRefreshing = false,
  className,
}: TableToolbarProps) {
  const isMobile = useIsMobile()
  const [sheetOpen, setSheetOpen] = React.useState(false)

  const reset = onResetFilters && activeFilterCount > 0 && (
    <Button variant="ghost" onClick={onResetFilters}>
      Reset
    </Button>
  )

  return (
    <div
      data-slot="table-toolbar"
      className={cn(
        "flex flex-wrap items-center gap-2 px-4 py-4 sm:px-5",
        className
      )}
    >
      {onSearchChange && (
        <SearchInput
          placeholder={searchPlaceholder}
          value={searchValue}
          onValueChange={onSearchChange}
          containerClassName="min-w-32 flex-1 md:max-w-xs"
        />
      )}

      {filters &&
        (isMobile ? (
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>
            <ListFilter />
            Filters
            {activeFilterCount > 0 && (
              <Badge variant="brand">{activeFilterCount}</Badge>
            )}
          </Button>
        ) : (
          <>
            {filters}
            {reset}
          </>
        ))}

      {(onRefresh || actions) && (
        <div className="ml-auto flex items-center gap-2">
          {onRefresh && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onRefresh}
              loading={isRefreshing}
              aria-label="Refresh"
              className="text-muted-foreground"
            >
              <RefreshCw />
            </Button>
          )}
          {actions}
        </div>
      )}

      {filters && isMobile && (
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="bottom" aria-describedby={undefined}>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
            </SheetHeader>
            <SheetBody>
              <div className="flex flex-col gap-3 *:w-full!">{filters}</div>
            </SheetBody>
            <SheetFooter className="flex-row justify-end">
              {reset}
              <SheetClose asChild>
                <Button>Show results</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}

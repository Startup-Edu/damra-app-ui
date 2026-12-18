import * as React from "react"
import { useVirtualizer } from "@tanstack/react-virtual"
import { Check, ChevronsUpDown, Search, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { HighlightSearch } from "@/components/ui/shared/HighlightSearch"

export interface SearchableSelectOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
  [key: string]: unknown
}

export type SortableOptionProp =
  | boolean
  | "asc"
  | "desc"
  | ((a: SearchableSelectOption, b: SearchableSelectOption) => number)

export interface SearchableSelectProps {
  id?: string
  options: SearchableSelectOption[]
  value?: string
  onChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  clearable?: boolean
  sortable?: SortableOptionProp
  className?: string
  triggerClassName?: string
  contentClassName?: string
  estimateSize?: number
  minHeight?: number
  maxHeight?: number
  /**
   * Server-side search: called on every keystroke (debounce in the caller) and
   * local filtering is skipped — `options` are expected to already match.
   */
  onSearchChange?: (query: string) => void
  /** Trigger label when `value` isn't among the current `options` (server search). */
  selectedLabel?: string
  /** Shown in the list while the caller is fetching (server search). */
  isLoading?: boolean
}

export function SearchableSelect({
  id,
  options,
  value,
  onChange,
  placeholder = "Select an option...",
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
  disabled = false,
  clearable = true,
  sortable = false,
  className,
  triggerClassName,
  contentClassName,
  estimateSize = 38,
  minHeight = 190, // Show at least 5 items (5 * 38 = 190px)
  maxHeight = 280,
  onSearchChange,
  selectedLabel,
  isLoading = false,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [searchQuery, setSearchQueryState] = React.useState("")
  const setSearchQuery = (q: string) => {
    setSearchQueryState(q)
    onSearchChange?.(q)
  }
  const [scrollElement, setScrollElement] =
    React.useState<HTMLDivElement | null>(null)

  const selectedOptionFound = React.useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  )
  const selectedOption =
    selectedOptionFound ??
    (value && selectedLabel ? { value, label: selectedLabel } : undefined)

  // Filter and sort options
  const filteredOptions = React.useMemo(() => {
    let result = options
    if (searchQuery.trim() && !onSearchChange) {
      const query = searchQuery.toLowerCase().trim()
      result = result.filter(
        (opt) =>
          opt.label.toLowerCase().includes(query) ||
          (opt.description && opt.description.toLowerCase().includes(query))
      )
    }

    if (sortable) {
      result = [...result]
      if (typeof sortable === "function") {
        result.sort(sortable)
      } else if (sortable === "desc") {
        result.sort((a, b) => b.label.localeCompare(a.label))
      } else {
        result.sort((a, b) => a.label.localeCompare(b.label))
      }
    }

    return result
  }, [options, searchQuery, sortable, onSearchChange])

  // Virtualizer setup
  const rowVirtualizer = useVirtualizer({
    count: filteredOptions.length,
    getScrollElement: () => scrollElement,
    estimateSize: () => estimateSize,
    overscan: 5,
  })

  // Measure container immediately on layout mount & open
  React.useLayoutEffect(() => {
    if (open && scrollElement) {
      rowVirtualizer.measure()
      const raf = requestAnimationFrame(() => {
        rowVirtualizer.measure()
      })
      return () => cancelAnimationFrame(raf)
    }
  }, [open, scrollElement, searchQuery, filteredOptions.length, rowVirtualizer])

  // Prevent Radix Dialog / parent scroll lock (e.g. react-remove-scroll) from suppressing wheel/touch scrolling
  React.useEffect(() => {
    if (!scrollElement) return

    const handleWheel = (e: WheelEvent) => {
      e.stopPropagation()
      if (e.defaultPrevented) {
        scrollElement.scrollTop += e.deltaY
      }
    }

    const handleTouchMove = (e: TouchEvent) => {
      e.stopPropagation()
    }

    scrollElement.addEventListener("wheel", handleWheel, { passive: false })
    scrollElement.addEventListener("touchmove", handleTouchMove, {
      passive: true,
    })
    return () => {
      scrollElement.removeEventListener("wheel", handleWheel)
      scrollElement.removeEventListener("touchmove", handleTouchMove)
    }
  }, [scrollElement])

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange("")
  }

  // Get virtual items or fallback if initial measurement hasn't completed
  const rawVirtualItems = rowVirtualizer.getVirtualItems()
  const virtualItems = React.useMemo(() => {
    if (rawVirtualItems.length > 0) {
      return rawVirtualItems
    }
    return filteredOptions.slice(0, 50).map((_, index) => ({
      index,
      start: index * estimateSize,
      size: estimateSize,
      key: index,
    }))
  }, [rawVirtualItems, filteredOptions, estimateSize])

  const totalContentHeight =
    rowVirtualizer.getTotalSize() || filteredOptions.length * estimateSize
  const containerHeight = Math.min(
    Math.max(filteredOptions.length * estimateSize, minHeight),
    maxHeight
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "h-9 w-[220px] justify-between border border-input bg-input/20 px-3 text-xs font-normal transition-[border-color,box-shadow,background-color] duration-160 ease-[var(--ease-out)] outline-none hover:bg-input/30 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 data-[state=open]:border-primary data-[state=open]:ring-2 data-[state=open]:ring-primary/30 dark:bg-input/30 dark:hover:bg-input/50",
            !selectedOption && "text-muted-foreground",
            triggerClassName,
            className
          )}
        >
          <span className="flex-1 truncate text-left">
            {selectedOption ? selectedOption.label : placeholder}
          </span>

          <div className="ml-1 flex shrink-0 items-center gap-1">
            {clearable && selectedOption && !disabled && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                className="rounded p-0.5 opacity-50 transition-opacity hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </span>
            )}
            <ChevronsUpDown className="h-3.5 w-3.5 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className={cn(
          "w-[260px] border border-border bg-popover p-0 text-popover-foreground shadow-lg",
          contentClassName
        )}
        align="start"
        onWheel={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col">
          {/* Search Header */}
          <div className="flex shrink-0 items-center border-b border-border px-3 py-2">
            <Search className="mr-2 h-3.5 w-3.5 shrink-0 opacity-50" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="p-0.5 opacity-50 hover:opacity-100"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Options Container */}
          {filteredOptions.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">
              {isLoading ? "Searching…" : emptyMessage}
            </div>
          ) : (
            <div
              ref={setScrollElement}
              style={{
                height: `${containerHeight}px`,
                maxHeight: `${maxHeight}px`,
              }}
              className="custom-scrollbar relative overflow-y-auto overscroll-contain p-1"
            >
              <div
                style={{
                  height: `${totalContentHeight}px`,
                  width: "100%",
                  position: "relative",
                }}
              >
                {virtualItems.map((virtualRow) => {
                  const option = filteredOptions[virtualRow.index]
                  if (!option) return null
                  const isSelected = option.value === value

                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={option.disabled}
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                      onClick={() => {
                        onChange(option.value)
                        setOpen(false)
                        setSearchQuery("")
                      }}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs transition-colors outline-none hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50",
                        isSelected &&
                          "bg-accent/80 font-semibold text-accent-foreground"
                      )}
                    >
                      <div className="flex min-w-0 flex-col pr-2">
                        <HighlightSearch
                          text={option.label}
                          query={searchQuery}
                          className="truncate"
                        />
                        {option.description && (
                          <HighlightSearch
                            text={option.description}
                            query={searchQuery}
                            className="truncate text-[10px] text-muted-foreground"
                          />
                        )}
                      </div>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

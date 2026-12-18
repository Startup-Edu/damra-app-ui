import * as React from "react"
import { useOnChange } from "@/hooks/use-on-change"
import {
  Calendar as IconCalendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { controlClass } from "@/components/ui/control"
import { useFieldControl } from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export interface DateRange {
  from?: Date
  to?: Date
  startDate?: string // YYYY-MM-DD
  endDate?: string // YYYY-MM-DD
}

export type DateRangeValue = DateRange

export interface DateRangePreset {
  id: string
  label: string
  getRange: () => { from: Date; to: Date }
}

export interface DateRangePickerProps {
  value?:
    | DateRange
    | { startDate?: string; endDate?: string }
    | { from?: Date; to?: Date }
  onChange: (range: DateRange | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  triggerClassName?: string
  align?: "start" | "center" | "end"
  presets?: DateRangePreset[]
  minDate?: Date
  maxDate?: Date
  showClear?: boolean
}

// ---------------------------------------------------------------------------
// Pure Date Helpers (Zero-dependency, timezone-safe date calculations)
// ---------------------------------------------------------------------------
function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

function parseDateInput(val: unknown): Date | undefined {
  if (!val) return undefined
  if (val instanceof Date) {
    if (isNaN(val.getTime())) return undefined
    return new Date(val.getFullYear(), val.getMonth(), val.getDate())
  }
  if (typeof val === "string") {
    const parts = val.split("-").map(Number)
    if (parts.length === 3 && !parts.some(isNaN)) {
      return new Date(parts[0], parts[1] - 1, parts[2])
    }
    const d = new Date(val)
    if (!isNaN(d.getTime())) {
      return new Date(d.getFullYear(), d.getMonth(), d.getDate())
    }
  }
  return undefined
}

function formatDisplayDate(date: Date | undefined, includeYear = true): string {
  if (!date) return ""
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: includeYear ? "numeric" : undefined,
  })
}

function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  )
}

function isBeforeDay(d1: Date, d2: Date): boolean {
  const t1 = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate()).getTime()
  const t2 = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate()).getTime()
  return t1 < t2
}

function isAfterDay(d1: Date, d2: Date): boolean {
  const t1 = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate()).getTime()
  const t2 = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate()).getTime()
  return t1 > t2
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

export const DEFAULT_DATE_PRESETS: DateRangePreset[] = [
  {
    id: "today",
    label: "Today",
    getRange: () => {
      const today = new Date()
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      return { from: d, to: d }
    },
  },
  {
    id: "yesterday",
    label: "Yesterday",
    getRange: () => {
      const today = new Date()
      const y = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - 1
      )
      return { from: y, to: y }
    },
  },
  {
    id: "last7",
    label: "Last 7 days",
    getRange: () => {
      const today = new Date()
      const to = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      )
      const from = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - 6
      )
      return { from, to }
    },
  },
  {
    id: "last30",
    label: "Last 30 days",
    getRange: () => {
      const today = new Date()
      const to = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      )
      const from = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() - 29
      )
      return { from, to }
    },
  },
  {
    id: "thisMonth",
    label: "This month",
    getRange: () => {
      const today = new Date()
      const from = new Date(today.getFullYear(), today.getMonth(), 1)
      const to = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      )
      return { from, to }
    },
  },
  {
    id: "lastMonth",
    label: "Last month",
    getRange: () => {
      const today = new Date()
      const from = new Date(today.getFullYear(), today.getMonth() - 1, 1)
      const to = new Date(today.getFullYear(), today.getMonth(), 0)
      return { from, to }
    },
  },
  {
    id: "thisYear",
    label: "This year",
    getRange: () => {
      const today = new Date()
      const from = new Date(today.getFullYear(), 0, 1)
      const to = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      )
      return { from, to }
    },
  },
]

export function DateRangePicker({
  value,
  onChange,
  placeholder = "Select dates",
  disabled = false,
  className,
  triggerClassName,
  align = "start",
  presets = DEFAULT_DATE_PRESETS,
  minDate,
  maxDate,
  showClear = true,
}: DateRangePickerProps) {
  const control = useFieldControl({})
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  // Normalize incoming range value
  const normalizedValue = React.useMemo(() => {
    if (!value) return undefined
    const anyVal = value as Record<string, unknown>
    const from = parseDateInput(anyVal.from || anyVal.startDate)
    const to = parseDateInput(anyVal.to || anyVal.endDate)
    if (!from) return undefined
    return { from, to: to || from }
  }, [value])

  const [isOpen, setIsOpen] = React.useState(false)
  const [internalRange, setInternalRange] = React.useState<
    { from?: Date; to?: Date } | undefined
  >(normalizedValue)
  const [hoverDate, setHoverDate] = React.useState<Date | null>(null)
  const [activePresetId, setActivePresetId] = React.useState<string | null>(
    null
  )
  const [viewMode, setViewMode] = React.useState<"days" | "months">("days")

  // Current calendar month & year view
  const today = React.useMemo(() => new Date(), [])
  const [viewDate, setViewDate] = React.useState<Date>(() => {
    return normalizedValue?.from || today
  })

  // Synchronize internal state when value or open changes
  useOnChange([normalizedValue, isOpen], () => {
    setInternalRange(normalizedValue)
    if (normalizedValue?.from) {
      setViewDate(normalizedValue.from)
    }
    setViewMode("days")
  })

  // Navigation handlers
  const handlePrevMonth = () => {
    if (viewMode === "months") {
      setViewDate(
        (prev) => new Date(prev.getFullYear() - 1, prev.getMonth(), 1)
      )
    } else {
      setViewDate(
        (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
      )
    }
  }

  const handleNextMonth = () => {
    if (viewMode === "months") {
      setViewDate(
        (prev) => new Date(prev.getFullYear() + 1, prev.getMonth(), 1)
      )
    } else {
      setViewDate(
        (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
      )
    }
  }

  // Preset click handler (instant apply for high-speed UX)
  const handlePresetClick = (preset: DateRangePreset) => {
    const range = preset.getRange()
    setInternalRange(range)
    setViewDate(range.from)
    setActivePresetId(preset.id)
    setViewMode("days")
    onChange({
      from: range.from,
      to: range.to,
      startDate: toDateKey(range.from),
      endDate: toDateKey(range.to),
    })
    setIsOpen(false)
  }

  // Interactive day click in calendar
  const handleDayClick = (clickedDate: Date) => {
    setActivePresetId(null)
    if (minDate && isBeforeDay(clickedDate, minDate)) return
    if (maxDate && isAfterDay(clickedDate, maxDate)) return

    // Case 1: Fresh selection or reset
    if (!internalRange?.from || (internalRange.from && internalRange.to)) {
      setInternalRange({ from: clickedDate, to: undefined })
      setHoverDate(null)
      return
    }

    // Case 2: From was set, selecting To
    if (internalRange.from && !internalRange.to) {
      if (isBeforeDay(clickedDate, internalRange.from)) {
        setInternalRange({ from: clickedDate, to: undefined })
        setHoverDate(null)
      } else {
        setInternalRange({ from: internalRange.from, to: clickedDate })
        setHoverDate(null)
      }
    }
  }

  // Apply button
  const handleApply = () => {
    if (!internalRange?.from) return
    const finalTo = internalRange.to || internalRange.from
    onChange({
      from: internalRange.from,
      to: finalTo,
      startDate: toDateKey(internalRange.from),
      endDate: toDateKey(finalTo),
    })
    setIsOpen(false)
  }

  // Cancel button
  const handleCancel = () => {
    setInternalRange(normalizedValue)
    setHoverDate(null)
    setIsOpen(false)
  }

  // Clear button
  const handleClear = () => {
    setInternalRange(undefined)
    setHoverDate(null)
    setActivePresetId(null)
    onChange(undefined)
    setIsOpen(false)
  }

  // Calculate day difference
  const calculateDayDifference = () => {
    if (!internalRange?.from) return 0
    const end = internalRange.to || internalRange.from
    const diffTime = Math.abs(end.getTime() - internalRange.from.getTime())
    return Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1
  }

  const dayCount = calculateDayDifference()
  const dayLabel = dayCount === 1 ? "day" : "days"

  // Trigger format display
  const formatRangeDisplay = () => {
    if (!internalRange?.from) return placeholder
    const from = internalRange.from
    const to = internalRange.to
    if (!to || isSameDay(from, to)) {
      return formatDisplayDate(from, true)
    }
    const sameYear = from.getFullYear() === to.getFullYear()
    const fromStr = formatDisplayDate(from, !sameYear)
    const toStr = formatDisplayDate(to, true)
    return `${fromStr} – ${toStr}`
  }

  // Effective visual range for highlights
  const effectiveRange = React.useMemo(() => {
    if (!internalRange?.from) return { start: null, end: null }
    if (internalRange.to) {
      return { start: internalRange.from, end: internalRange.to }
    }
    if (hoverDate && isAfterDay(hoverDate, internalRange.from)) {
      return { start: internalRange.from, end: hoverDate }
    }
    return { start: internalRange.from, end: internalRange.from }
  }, [internalRange, hoverDate])

  // Calendar cells computation (42 cells: 6 rows x 7 cols)
  const calendarCells = React.useMemo(() => {
    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()

    const firstDayOfMonth = new Date(year, month, 1)
    const startDayIndex = firstDayOfMonth.getDay() // 0 = Sunday
    const daysInCurrentMonth = new Date(year, month + 1, 0).getDate()
    const daysInPrevMonth = new Date(year, month, 0).getDate()

    interface Cell {
      date: Date
      isCurrentMonth: boolean
      key: string
    }

    const cells: Cell[] = []

    // 1. Leading days from previous month
    for (let i = 0; i < startDayIndex; i++) {
      const dayNum = daysInPrevMonth - startDayIndex + 1 + i
      const date = new Date(year, month - 1, dayNum)
      cells.push({ date, isCurrentMonth: false, key: `prev-${dayNum}` })
    }

    // 2. Current month days
    for (let dayNum = 1; dayNum <= daysInCurrentMonth; dayNum++) {
      const date = new Date(year, month, dayNum)
      cells.push({ date, isCurrentMonth: true, key: `curr-${dayNum}` })
    }

    // 3. Trailing days to finish 42 cells
    const remaining = 42 - cells.length
    for (let dayNum = 1; dayNum <= remaining; dayNum++) {
      const date = new Date(year, month + 1, dayNum)
      cells.push({ date, isCurrentMonth: false, key: `next-${dayNum}` })
    }

    return cells
  }, [viewDate])

  const hasValue = Boolean(internalRange?.from)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <div
        className={cn("relative w-full sm:w-60", className, triggerClassName)}
      >
        <PopoverTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            disabled={disabled}
            aria-label={
              control.id
                ? undefined
                : hasValue
                  ? `${placeholder}: ${formatRangeDisplay()}`
                  : placeholder
            }
            className={cn(
              controlClass,
              "flex h-9 items-center gap-2 pr-9 pl-3 text-left pointer-coarse:min-h-11",
              !hasValue && "text-subtle-foreground"
            )}
            {...control}
          >
            <IconCalendar
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground"
            />
            <span className="truncate">{formatRangeDisplay()}</span>
          </button>
        </PopoverTrigger>
        {showClear && hasValue && !disabled ? (
          <button
            type="button"
            aria-label="Clear dates"
            onClick={() => {
              handleClear()
              triggerRef.current?.focus()
            }}
            className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
          >
            <X aria-hidden className="size-4" />
          </button>
        ) : (
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
        )}
      </div>

      <PopoverContent
        aria-label={placeholder}
        className="w-auto max-w-[calc(100vw-2rem)] p-0"
        align={align}
        sideOffset={6}
        collisionPadding={16}
      >
        <div className="flex flex-col sm:flex-row">
          {/* Presets */}
          <div className="shrink-0 p-2 select-none sm:w-36">
            <div className="grid grid-cols-2 gap-0.5 sm:grid-cols-1">
              {presets.map((preset) => {
                const isSelected = activePresetId === preset.id
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={cn(
                      "flex min-h-8 w-full cursor-pointer items-center rounded-sm px-2.5 text-left text-sm transition-colors duration-120 pointer-coarse:min-h-11",
                      isSelected
                        ? "bg-primary-soft font-medium text-primary-text"
                        : "hover:bg-accent"
                    )}
                  >
                    <span className="truncate">{preset.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Calendar */}
          <div className="p-3 sm:w-[19rem]">
            {/* Header: Month & Year Title + Switcher + Prev/Next Controls */}
            <div className="mb-2 flex items-center justify-between">
              {viewMode === "days" ? (
                <button
                  type="button"
                  onClick={() => setViewMode("months")}
                  className="flex h-8 cursor-pointer items-center gap-1 rounded-sm px-2 text-sm font-semibold hover:bg-accent"
                  aria-label={`${MONTH_NAMES[viewDate.getMonth()]} ${viewDate.getFullYear()}, choose a month`}
                >
                  <span>
                    {MONTH_NAMES[viewDate.getMonth()]} {viewDate.getFullYear()}
                  </span>
                  <ChevronDown className="size-3 opacity-60" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setViewMode("days")}
                  className="flex h-8 cursor-pointer items-center gap-1 rounded-sm px-2 text-sm font-semibold hover:bg-accent"
                  aria-label={`${viewDate.getFullYear()}, back to days`}
                >
                  <span>{viewDate.getFullYear()}</span>
                </button>
              )}

              <div className="flex items-center gap-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handlePrevMonth}
                  className="text-muted-foreground"
                  aria-label={
                    viewMode === "months" ? "Previous year" : "Previous month"
                  }
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleNextMonth}
                  className="text-muted-foreground"
                  aria-label={
                    viewMode === "months" ? "Next year" : "Next month"
                  }
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>

            {/* View Mode: Month Grid Switcher */}
            {viewMode === "months" ? (
              <div className="grid grid-cols-3 gap-1.5 py-4">
                {MONTH_SHORT.map((mShort, idx) => {
                  const isCurrent = viewDate.getMonth() === idx
                  return (
                    <Button
                      key={mShort}
                      type="button"
                      variant={isCurrent ? "default" : "ghost"}
                      size="sm"
                      onClick={() => {
                        setViewDate(new Date(viewDate.getFullYear(), idx, 1))
                        setViewMode("days")
                      }}
                      aria-pressed={isCurrent}
                    >
                      {mShort}
                    </Button>
                  )
                })}
              </div>
            ) : (
              <>
                {/* Calendar Days Header */}
                <div className="grid grid-cols-7 pb-1 text-center">
                  {DAY_LABELS.map((dayLabel) => (
                    <div
                      key={dayLabel}
                      className="text-xs text-muted-foreground select-none"
                    >
                      {dayLabel}
                    </div>
                  ))}
                </div>

                {/* 42-cell Calendar Grid */}
                <div
                  className="grid grid-cols-7 gap-y-0.5"
                  onMouseLeave={() => setHoverDate(null)}
                >
                  {calendarCells.map((cell) => {
                    const cellDate = cell.date
                    const isCurrent = cell.isCurrentMonth
                    const isToday = isSameDay(cellDate, today)

                    const isRangeStart =
                      effectiveRange.start &&
                      isSameDay(cellDate, effectiveRange.start)
                    const isRangeEnd =
                      effectiveRange.end &&
                      isSameDay(cellDate, effectiveRange.end)
                    const isRangeMiddle =
                      effectiveRange.start &&
                      effectiveRange.end &&
                      isAfterDay(cellDate, effectiveRange.start) &&
                      isBeforeDay(cellDate, effectiveRange.end)

                    const isDisabled =
                      Boolean(minDate && isBeforeDay(cellDate, minDate)) ||
                      Boolean(maxDate && isAfterDay(cellDate, maxDate))

                    return (
                      <div
                        key={cell.key}
                        className={cn(
                          "flex h-9 items-center justify-center pointer-coarse:h-10",
                          // Range middle ribbon connection
                          isRangeMiddle && "bg-primary-soft",
                          isRangeStart &&
                            effectiveRange.end &&
                            !isSameDay(
                              effectiveRange.start,
                              effectiveRange.end
                            ) &&
                            "rounded-l-sm bg-primary-soft",
                          isRangeEnd &&
                            effectiveRange.start &&
                            !isSameDay(
                              effectiveRange.start,
                              effectiveRange.end
                            ) &&
                            "rounded-r-sm bg-primary-soft"
                        )}
                      >
                        <button
                          type="button"
                          disabled={isDisabled}
                          aria-label={formatDisplayDate(cellDate)}
                          aria-current={isToday ? "date" : undefined}
                          aria-pressed={Boolean(
                            isRangeStart || isRangeEnd || isRangeMiddle
                          )}
                          onClick={() => {
                            if (!cell.isCurrentMonth) {
                              setViewDate(
                                new Date(
                                  cellDate.getFullYear(),
                                  cellDate.getMonth(),
                                  1
                                )
                              )
                            }
                            handleDayClick(cellDate)
                          }}
                          onMouseEnter={() => {
                            if (internalRange?.from && !internalRange.to) {
                              setHoverDate(cellDate)
                            }
                          }}
                          className={cn(
                            "relative flex size-9 cursor-pointer items-center justify-center rounded-sm text-sm tabular-nums transition-colors duration-120 disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:size-10",
                            // Outside month
                            !isCurrent && "text-subtle-foreground",
                            isCurrent && "text-foreground",
                            // Hover on unselected
                            !isRangeStart &&
                              !isRangeEnd &&
                              !isRangeMiddle &&
                              "hover:bg-accent",
                            // Range middle
                            isRangeMiddle && "rounded-none text-primary-text",
                            // Range endpoints
                            (isRangeStart || isRangeEnd) &&
                              "bg-primary font-medium text-primary-foreground",
                            // Today ring indicator
                            isToday &&
                              !isRangeStart &&
                              !isRangeEnd &&
                              !isRangeMiddle &&
                              "font-semibold"
                          )}
                        >
                          <span aria-hidden>{cellDate.getDate()}</span>

                          {/* Today dot indicator */}
                          {isToday &&
                            !isRangeStart &&
                            !isRangeEnd &&
                            !isRangeMiddle && (
                              <span
                                aria-hidden
                                className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary"
                              />
                            )}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </>
            )}

            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground" role="status">
                {internalRange?.from
                  ? `${dayCount} ${dayLabel}`
                  : "Pick the first and last day"}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleApply}
                  disabled={!internalRange?.from}
                >
                  Apply
                </Button>
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default DateRangePicker

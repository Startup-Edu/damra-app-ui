import * as React from "react"
import { Check, ChevronsUpDown, X } from "lucide-react"

import { controlClass } from "@/components/ui/control"
import { useFieldControl } from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { SearchInput } from "@/components/ui/search-input"
import { cn } from "@/lib/utils"
import { HighlightSearch } from "./HighlightSearch"

export interface SearchableSelectOption {
  value: string
  label: string
  description?: string
  disabled?: boolean
  [key: string]: unknown
}

export interface SearchableSelectProps {
  id?: string
  options: SearchableSelectOption[]
  value?: string
  /** Gets `""` when the selection is cleared. */
  onChange: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  disabled?: boolean
  clearable?: boolean
  sortable?: "asc"
  /** Width and spacing of the control; it fills its container by default. */
  className?: string
  triggerClassName?: string
  contentClassName?: string
  /** Needed outside a `Field`; falls back to the placeholder. */
  "aria-label"?: string
  /**
   * Server-side search: called on every keystroke (debounce in the caller) and
   * local filtering is skipped, as `options` are expected to already match.
   */
  onSearchChange?: (query: string) => void
  /** Trigger text when `value` isn't among the current `options` (server search). */
  selectedLabel?: string
  /** The caller is fetching options. */
  isLoading?: boolean
  /** Called when the list opens: start fetching `options` here, not earlier. */
  onOpen?: () => void
}

/**
 * Select with a search box, for more than about seven options; use `Select` for
 * fewer. Arrow keys, Home, End, Enter and Escape work from the search box.
 */
export function SearchableSelect({
  id,
  options,
  value,
  onChange,
  placeholder = "Select an option",
  searchPlaceholder = "Search",
  emptyMessage = "No results",
  disabled = false,
  clearable = true,
  sortable,
  className,
  triggerClassName,
  contentClassName,
  "aria-label": ariaLabel,
  onSearchChange,
  selectedLabel,
  isLoading = false,
  onOpen,
}: SearchableSelectProps) {
  const control = useFieldControl(id ? { id } : {})
  const listId = React.useId()
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [active, setActive] = React.useState(0)

  const search = (next: string) => {
    setQuery(next)
    setActive(0)
    onSearchChange?.(next)
  }

  const visible = React.useMemo(() => {
    const term = query.trim().toLowerCase()
    const result =
      term && !onSearchChange
        ? options.filter(
            (o) =>
              o.label.toLowerCase().includes(term) ||
              o.description?.toLowerCase().includes(term)
          )
        : options
    return sortable
      ? [...result].sort((a, b) => a.label.localeCompare(b.label))
      : result
  }, [options, query, sortable, onSearchChange])

  const selected =
    options.find((o) => o.value === value) ??
    (value && selectedLabel ? { value, label: selectedLabel } : undefined)
  const label = ariaLabel ?? (control.id ? undefined : placeholder)

  const handleOpenChange = (next: boolean) => {
    if (next) {
      onOpen?.()
      setActive(
        Math.max(
          0,
          visible.findIndex((o) => o.value === value)
        )
      )
    } else if (query) {
      search("")
    }
    setOpen(next)
  }

  const pick = (option: SearchableSelectOption | undefined) => {
    if (!option || option.disabled) return
    onChange(option.value)
    handleOpenChange(false)
  }

  /** Highlights the first enabled option from `from` in direction `step`. */
  const move = (from: number, step: 1 | -1) => {
    for (let i = from; i >= 0 && i < visible.length; i += step) {
      if (!visible[i].disabled) return setActive(i)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === "ArrowDown") move(active + 1, 1)
    else if (e.key === "ArrowUp") move(active - 1, -1)
    else if (e.key === "Home") move(0, 1)
    else if (e.key === "End") move(visible.length - 1, -1)
    else if (e.key === "Enter") pick(visible[active])
    else return
    e.preventDefault()
  }

  // Keep the highlighted option in view when the keyboard moves it.
  React.useEffect(() => {
    if (open)
      document
        .getElementById(`${listId}-${active}`)
        ?.scrollIntoView?.({ block: "nearest" })
  }, [open, active, listId])

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <div className={cn("relative w-full", triggerClassName, className)}>
        <PopoverTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-label={label}
            disabled={disabled}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault()
                handleOpenChange(true)
              }
            }}
            className={cn(
              controlClass,
              "flex h-9 items-center pr-9 pl-3 text-left pointer-coarse:min-h-11",
              clearable && selected && !disabled && "pr-15"
            )}
            {...control}
          >
            <span
              className={cn(
                "min-w-0 flex-1 truncate",
                !selected && "text-subtle-foreground"
              )}
            >
              {selected?.label ?? placeholder}
            </span>
          </button>
        </PopoverTrigger>
        <ChevronsUpDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
        {clearable && selected && !disabled && (
          <button
            type="button"
            aria-label={`Clear ${selected.label}`}
            onClick={() => {
              onChange("")
              triggerRef.current?.focus()
            }}
            className="absolute inset-y-0 right-8 flex w-7 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground"
          >
            <X aria-hidden className="size-4" />
          </button>
        )}
      </div>

      <PopoverContent
        aria-label={label ?? searchPlaceholder}
        className={cn(
          "flex w-(--radix-popover-trigger-width) min-w-60 flex-col p-1",
          contentClassName
        )}
      >
        <SearchInput
          value={query}
          onValueChange={search}
          placeholder={searchPlaceholder}
          isLoading={isLoading}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={
            visible.length > 0 ? `${listId}-${active}` : undefined
          }
          onKeyDown={handleKeyDown}
          containerClassName="mb-1"
          className="rounded-lg-inner border-transparent bg-muted hover:border-transparent focus-visible:border-transparent focus-visible:outline-none"
        />
        <div
          id={listId}
          role="listbox"
          aria-label={label ?? searchPlaceholder}
          // Inside a dialog the page's scroll lock would swallow these.
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="max-h-72 overflow-y-auto overscroll-contain"
        >
          {visible.map((option, index) => {
            const isSelected = option.value === value
            return (
              <div
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                // Keeps focus in the search box.
                onMouseDown={(e) => e.preventDefault()}
                onMouseMove={() =>
                  !option.disabled && index !== active && setActive(index)
                }
                onClick={() => pick(option)}
                className={cn(
                  "flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-lg-inner px-2.5 py-1.5 text-sm pointer-coarse:min-h-11",
                  index === active && "bg-accent",
                  option.disabled && "cursor-not-allowed opacity-50"
                )}
              >
                <span className="flex min-w-0 flex-col">
                  <HighlightSearch
                    text={option.label}
                    query={query}
                    className="truncate"
                  />
                  {option.description && (
                    <HighlightSearch
                      text={option.description}
                      query={query}
                      className="truncate text-xs text-muted-foreground"
                    />
                  )}
                </span>
                {isSelected && (
                  <Check
                    aria-hidden
                    className="size-4 shrink-0 text-primary-text"
                  />
                )}
              </div>
            )
          })}
        </div>
        {visible.length === 0 && (
          <p
            role="status"
            className="px-2.5 py-6 text-center text-sm text-muted-foreground"
          >
            {isLoading ? (query ? "Searching…" : "Loading…") : emptyMessage}
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}

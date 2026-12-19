import * as React from "react"
import { Search, X } from "lucide-react"

import { controlClass } from "@/components/ui/control"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

export interface SearchInputProps extends Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type"
> {
  value: string
  onValueChange: (value: string) => void
  isLoading?: boolean
  containerClassName?: string
}

/** Search box with a clear button; Escape clears it too. */
export function SearchInput({
  value,
  onValueChange,
  isLoading = false,
  placeholder = "Search",
  className,
  containerClassName,
  ref,
  onKeyDown,
  ...props
}: SearchInputProps) {
  const innerRef = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(ref, () => innerRef.current!)

  return (
    <div className={cn("relative", containerClassName)}>
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground">
        {isLoading ? <Spinner /> : <Search aria-hidden className="size-4" />}
      </span>
      <input
        ref={innerRef}
        type="search"
        data-slot="search-input"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          onKeyDown?.(e)
          if (e.key === "Escape" && value) {
            e.preventDefault()
            e.stopPropagation()
            onValueChange("")
          }
        }}
        className={cn(
          controlClass,
          "h-9 pr-9 pl-9 pointer-coarse:min-h-11 [&::-webkit-search-cancel-button]:hidden",
          className
        )}
        {...props}
      />
      {value && !props.disabled && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onValueChange("")
            innerRef.current?.focus()
          }}
          className="absolute inset-y-0 right-0 flex w-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  )
}

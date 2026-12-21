import { useMemo, useState } from "react"
import { SearchableSelect } from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useSchoolOptionsQuery } from "../_hooks/useSchools"
import type { SchoolOption } from "../_types/school.types"

export interface SchoolSelectProps {
  id?: string
  /** Selected school id ('' = none). */
  value: string
  onChange: (id: string, school?: SchoolOption) => void
  /** Label to show for `value` before it appears in search results (e.g. when editing). */
  selectedLabel?: string
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  triggerClassName?: string
}

/** Server-searched picker of ACTIVE schools (GET /auth/schools). */
export function SchoolSelect({
  id,
  value,
  onChange,
  selectedLabel,
  placeholder = "Select a school…",
  disabled,
  clearable = true,
  triggerClassName = "w-full",
}: SchoolSelectProps) {
  const [search, setSearch] = useState("")
  const debounced = useDebouncedValue(search, 300)
  const [opened, setOpened] = useState(false)
  const { data, isFetching } = useSchoolOptionsQuery(
    debounced,
    // A chosen school without a label needs the list for its name.
    opened || (!!value && !selectedLabel)
  )
  const schools = useMemo(() => data?.data ?? [], [data])

  const options = useMemo(
    () =>
      schools.map((s) => ({
        value: s.id,
        label: s.name_en,
        description: [s.name_kh, s.province].filter(Boolean).join(" · "),
      })),
    [schools]
  )

  return (
    <SearchableSelect
      id={id}
      options={options}
      value={value}
      onChange={(next) =>
        onChange(
          next,
          schools.find((s) => s.id === next)
        )
      }
      onOpen={() => setOpened(true)}
      onSearchChange={setSearch}
      isLoading={isFetching}
      selectedLabel={selectedLabel}
      placeholder={placeholder}
      searchPlaceholder="Search by English or Khmer name…"
      emptyMessage="No active schools match."
      disabled={disabled}
      clearable={clearable}
      triggerClassName={triggerClassName}
      contentClassName="w-[var(--radix-popover-trigger-width)] min-w-[260px]"
    />
  )
}

import {
  DateRangePicker,
  type DateRangeValue,
} from "@/components/ui/date-range-picker"

export type { DateRangeValue }

export interface DateRangeFilterProps {
  value?: DateRangeValue
  onChange: (value: DateRangeValue | undefined) => void
  className?: string
  triggerClassName?: string
  placeholder?: string
}

export function DateRangeFilter({
  value,
  onChange,
  className,
  triggerClassName,
  placeholder = "Submitted date",
}: DateRangeFilterProps) {
  return (
    <DateRangePicker
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      align="start"
      className={className}
      triggerClassName={triggerClassName}
    />
  )
}

export default DateRangeFilter

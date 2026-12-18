import { cn } from "@/lib/utils"

/** Signed coin amount: credits read green with "+", debits red with "−". */
export function CoinAmount({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  const positive = value > 0
  return (
    <span
      className={cn(
        "font-medium tabular-nums",
        positive
          ? "text-emerald-600 dark:text-emerald-400"
          : value < 0
            ? "text-destructive"
            : "text-muted-foreground",
        className
      )}
    >
      {positive ? "+" : value < 0 ? "−" : ""}
      {Math.abs(value).toLocaleString()}
    </span>
  )
}

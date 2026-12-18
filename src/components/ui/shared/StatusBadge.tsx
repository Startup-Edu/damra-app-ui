import { Badge, type BadgeVariant } from "@/components/ui/badge"

/** What one feature's statuses are called and which tone each one gets. */
export type StatusMap<S extends string> = Record<
  S,
  { label: string; variant: BadgeVariant }
>

/**
 * Status pill. Keep the map next to the feature. Tones mean the same everywhere:
 * neutral = not started or closed, info = scheduled or open, warning = needs
 * someone or is running now, success = done, destructive = failed or refused.
 */
export function StatusBadge<S extends string>({
  status,
  map,
}: {
  status: S
  map: StatusMap<S>
}) {
  const entry = map[status] as StatusMap<S>[S] | undefined
  return (
    <Badge variant={entry?.variant ?? "neutral"}>
      {entry?.label ?? status}
    </Badge>
  )
}

/** Active / inactive. Inactive is a normal state, so it is grey, not red. */
export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <Badge variant={active ? "success" : "neutral"}>
      {active ? "Active" : "Inactive"}
    </Badge>
  )
}

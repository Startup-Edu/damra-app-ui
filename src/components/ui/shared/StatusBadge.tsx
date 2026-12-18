import { Badge } from "@/components/ui/badge"

/** Active / Inactive pill used across list pages. */
export function ActiveBadge({ active }: { active: boolean }) {
  return active ? (
    <Badge variant="success">Active</Badge>
  ) : (
    <Badge variant="destructive">Inactive</Badge>
  )
}

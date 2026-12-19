export type DiffKind = "added" | "removed" | "changed" | "same"

export interface DiffRow {
  path: string
  kind: DiffKind
  before: unknown
  after: unknown
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === "object" && !Array.isArray(v)

/** Flattens nested objects to dot paths; arrays and scalars are leaves. */
export function flatten(
  value: unknown,
  prefix = "",
  out: Record<string, unknown> = {}
): Record<string, unknown> {
  if (isPlainObject(value) && Object.keys(value).length > 0) {
    for (const [k, v] of Object.entries(value))
      flatten(v, prefix ? `${prefix}.${k}` : k, out)
  } else if (prefix) {
    out[prefix] = value
  } else if (value !== null && value !== undefined) {
    out["(value)"] = value
  }
  return out
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Field-by-field comparison of an audit entry's before/after snapshots; changes first. */
export function diffSnapshots(before: unknown, after: unknown): DiffRow[] {
  const a = flatten(before)
  const b = flatten(after)
  const paths = [...new Set([...Object.keys(a), ...Object.keys(b)])]
  const order: Record<DiffKind, number> = {
    changed: 0,
    added: 1,
    removed: 2,
    same: 3,
  }
  return paths
    .map((path): DiffRow => {
      const inA = path in a
      const inB = path in b
      const kind: DiffKind = !inA
        ? "added"
        : !inB
          ? "removed"
          : same(a[path], b[path])
            ? "same"
            : "changed"
      return { path, kind, before: a[path], after: b[path] }
    })
    .sort(
      (x, y) => order[x.kind] - order[y.kind] || x.path.localeCompare(y.path)
    )
}

/** Compact display of a snapshot value. */
export function showValue(v: unknown): string {
  if (v === undefined) return ""
  if (v === null) return "null"
  if (typeof v === "string") return v
  return JSON.stringify(v)
}

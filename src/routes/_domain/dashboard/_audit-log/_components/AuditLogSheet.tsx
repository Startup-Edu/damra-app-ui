import { useState } from "react"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDateTime } from "@/lib/datetime"
import { cn } from "@/lib/utils"
import { useAuditLogQuery } from "../_hooks/useAuditLogs"
import { diffSnapshots, showValue, type DiffKind } from "../_lib/jsonDiff"

const KIND_LABEL: Record<DiffKind, string> = {
  changed: "Changed",
  added: "Added",
  removed: "Removed",
  same: "Same",
}
const KIND_VARIANT: Record<
  DiffKind,
  "warning" | "success" | "destructive" | "outline"
> = {
  changed: "warning",
  added: "success",
  removed: "destructive",
  same: "outline",
}

function Meta({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[96px_1fr] gap-2 py-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-all">{value || "—"}</dd>
    </div>
  )
}

/** One audit entry: who/when/where plus a field-by-field before → after diff. */
export function AuditLogSheet({
  id,
  onOpenChange,
}: {
  id: string | null
  onOpenChange: (open: boolean) => void
}) {
  const { data, isLoading, isError, refetch } = useAuditLogQuery(id)
  const e = data?.data
  const [showSame, setShowSame] = useState(false)
  const [raw, setRaw] = useState(false)

  const rows = e ? diffSnapshots(e.old_value, e.new_value) : []
  const visible = showSame ? rows : rows.filter((r) => r.kind !== "same")
  const sameCount = rows.length - rows.filter((r) => r.kind !== "same").length

  return (
    <Sheet open={!!id} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>
            {e ? (
              <span className="flex items-center gap-2">
                <Badge variant="secondary">{e.operation}</Badge> {e.table_name}
              </span>
            ) : (
              "Audit entry"
            )}
          </SheetTitle>
          <SheetDescription>
            {e ? `#${e.id} · ${formatDateTime(e.created_at)}` : "Loading…"}
          </SheetDescription>
        </SheetHeader>

        <SheetBody>
          <div className="space-y-5 text-xs">
            {isLoading ? (
              <Skeleton className="h-40" />
            ) : isError || !e ? (
              <div
                role="alert"
                className="space-y-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive"
              >
                <p className="font-medium">Couldn't load this entry.</p>
                <Button size="sm" variant="outline" onClick={() => refetch()}>
                  Retry
                </Button>
              </div>
            ) : (
              <>
                <dl className="divide-y rounded-lg border px-3">
                  <Meta
                    label="Who"
                    value={
                      e.actor
                        ? `${e.actor.name ?? "—"} (${e.actor.email ?? e.actor.id})`
                        : "System"
                    }
                  />
                  <Meta
                    label="Record"
                    value={<span className="font-mono">{e.row_id}</span>}
                  />
                  <Meta
                    label="Request"
                    value={
                      e.method || e.path
                        ? `${e.method ?? ""} ${e.path ?? ""}`
                        : null
                    }
                  />
                  <Meta label="IP address" value={e.ip_address} />
                  <Meta label="Device" value={e.user_agent} />
                </dl>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="font-semibold">Changes</h3>
                    <div className="flex gap-1">
                      {sameCount > 0 && !raw && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7"
                          onClick={() => setShowSame((v) => !v)}
                        >
                          {showSame ? "Hide" : "Show"} {sameCount} unchanged
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7"
                        aria-pressed={raw}
                        onClick={() => setRaw((v) => !v)}
                      >
                        {raw ? "Field view" : "Raw JSON"}
                      </Button>
                    </div>
                  </div>

                  {raw ? (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {(["old_value", "new_value"] as const).map((k) => (
                        <div key={k} className="min-w-0">
                          <p className="mb-1 text-[11px] text-muted-foreground">
                            {k === "old_value" ? "Before" : "After"}
                          </p>
                          <pre className="max-h-96 overflow-auto rounded-lg border bg-muted/40 p-2 font-mono text-[11px] break-all whitespace-pre-wrap">
                            {e[k] === null || e[k] === undefined
                              ? "—"
                              : JSON.stringify(e[k], null, 2)}
                          </pre>
                        </div>
                      ))}
                    </div>
                  ) : rows.length === 0 ? (
                    <p className="text-muted-foreground">
                      No data was recorded for this event.
                    </p>
                  ) : visible.length === 0 ? (
                    <p className="text-muted-foreground">No fields changed.</p>
                  ) : (
                    <div className="overflow-hidden rounded-lg border">
                      <table className="w-full table-fixed">
                        <thead className="bg-muted/50 text-left text-[11px] text-muted-foreground">
                          <tr>
                            <th className="w-[32%] px-2 py-1.5 font-medium">
                              Field
                            </th>
                            <th className="px-2 py-1.5 font-medium">Before</th>
                            <th className="px-2 py-1.5 font-medium">After</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {visible.map((r) => (
                            <tr key={r.path} className="align-top">
                              <td className="px-2 py-1.5">
                                <div className="font-mono break-all">
                                  {r.path}
                                </div>
                                <Badge
                                  variant={KIND_VARIANT[r.kind]}
                                  className="mt-0.5 text-[9px]"
                                >
                                  {KIND_LABEL[r.kind]}
                                </Badge>
                              </td>
                              <td
                                className={cn(
                                  "px-2 py-1.5 font-mono break-all",
                                  r.kind !== "same" &&
                                    "text-muted-foreground line-through decoration-destructive/40"
                                )}
                              >
                                {showValue(r.before)}
                              </td>
                              <td className="px-2 py-1.5 font-mono break-all">
                                {showValue(r.after)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

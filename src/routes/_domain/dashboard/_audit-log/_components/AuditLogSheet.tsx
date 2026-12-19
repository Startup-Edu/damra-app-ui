import { useState } from "react"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  DescriptionItem,
  DescriptionList,
  StatusBadge,
  type StatusMap,
} from "@/components/ui/shared"
import { Skeleton } from "@/components/ui/skeleton"
import { useLastValue, useResetOnOpen } from "@/hooks/use-on-change"
import { formatDateTime } from "@/lib/datetime"
import { cn } from "@/lib/utils"
import { useAuditLogQuery } from "../_hooks/useAuditLogs"
import { diffSnapshots, showValue, type DiffKind } from "../_lib/jsonDiff"
import { OPERATIONS } from "../_lib/operations"

const KINDS: StatusMap<DiffKind> = {
  changed: { label: "Changed", variant: "info" },
  added: { label: "Added", variant: "success" },
  removed: { label: "Removed", variant: "destructive" },
  same: { label: "Same", variant: "neutral" },
}

/** One audit entry: who/when/where plus a field-by-field before → after diff. */
export function AuditLogSheet({
  id,
  onOpenChange,
}: {
  id: string | null
  onOpenChange: (open: boolean) => void
}) {
  const open = !!id
  const shownId = useLastValue(id)
  const { data, isLoading, isError, refetch } = useAuditLogQuery(shownId, open)
  const e = data?.data
  const [showSame, setShowSame] = useState(false)
  const [raw, setRaw] = useState(false)
  useResetOnOpen(open, id, () => {
    setShowSame(false)
    setRaw(false)
  })

  const rows = e ? diffSnapshots(e.old_value, e.new_value) : []
  const changes = rows.filter((r) => r.kind !== "same")
  const visible = showSame ? rows : changes
  const sameCount = rows.length - changes.length

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl">
        <SheetHeader>
          <SheetTitle>
            {e ? (
              <span className="flex flex-wrap items-center gap-2">
                {e.table_name}
                <StatusBadge status={e.operation} map={OPERATIONS} />
              </span>
            ) : (
              "Audit entry"
            )}
          </SheetTitle>
          <SheetDescription>
            #{shownId}
            {e && ` · ${formatDateTime(e.created_at)}`}
          </SheetDescription>
        </SheetHeader>

        <SheetBody>
          {isLoading && <Skeleton className="h-40" />}
          {isError && (
            <Alert
              variant="destructive"
              action={
                <Button size="sm" variant="secondary" onClick={() => refetch()}>
                  Retry
                </Button>
              }
            >
              Couldn't load this entry.
            </Alert>
          )}

          {e && (
            <div className="space-y-6">
              <DescriptionList>
                <DescriptionItem label="Who">
                  {e.actor ? (
                    <>
                      {e.actor.name ?? "No name"}
                      <span className="block text-xs text-muted-foreground">
                        {e.actor.email ?? e.actor.id}
                      </span>
                    </>
                  ) : (
                    "System"
                  )}
                </DescriptionItem>
                <DescriptionItem label="IP address">
                  {e.ip_address}
                </DescriptionItem>
                <DescriptionItem label="Record" className="sm:col-span-2">
                  <span className="font-mono text-xs">{e.row_id}</span>
                </DescriptionItem>
                <DescriptionItem label="Request" className="sm:col-span-2">
                  {(e.method || e.path) && (
                    <span className="font-mono text-xs">
                      {e.method} {e.path}
                    </span>
                  )}
                </DescriptionItem>
                <DescriptionItem label="Device" className="sm:col-span-2">
                  {e.user_agent}
                </DescriptionItem>
              </DescriptionList>

              <section>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold">Changes</h3>
                  <div className="flex gap-1">
                    {sameCount > 0 && !raw && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setShowSame((v) => !v)}
                      >
                        {showSame ? "Hide" : "Show"} {sameCount} unchanged
                      </Button>
                    )}
                    {rows.length > 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setRaw((v) => !v)}
                      >
                        {raw ? "Show fields" : "Show JSON"}
                      </Button>
                    )}
                  </div>
                </div>

                {rows.length === 0 ? (
                  <p className="text-muted-foreground">
                    No data was recorded for this event.
                  </p>
                ) : raw ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {(["old_value", "new_value"] as const).map((k) => (
                      <div key={k} className="min-w-0">
                        <p className="mb-1 text-xs text-muted-foreground">
                          {k === "old_value" ? "Before" : "After"}
                        </p>
                        <pre className="rounded-md bg-muted p-3 font-mono text-xs break-all whitespace-pre-wrap">
                          {e[k] === null || e[k] === undefined
                            ? "—"
                            : JSON.stringify(e[k], null, 2)}
                        </pre>
                      </div>
                    ))}
                  </div>
                ) : visible.length === 0 ? (
                  <p className="text-muted-foreground">No fields changed.</p>
                ) : (
                  <table className="w-full table-fixed text-left text-xs">
                    <thead className="text-muted-foreground">
                      <tr>
                        <th className="w-[36%] py-2 pr-3 font-medium">Field</th>
                        <th className="py-2 pr-3 font-medium">Before</th>
                        <th className="py-2 font-medium">After</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {visible.map((r) => (
                        <tr key={r.path} className="align-top">
                          <td className="py-2 pr-3">
                            <div className="mb-1 font-mono break-all">
                              {r.path}
                            </div>
                            <StatusBadge status={r.kind} map={KINDS} />
                          </td>
                          <td
                            className={cn(
                              "py-2 pr-3 font-mono break-all",
                              r.kind !== "same" &&
                                "text-muted-foreground line-through"
                            )}
                          >
                            {showValue(r.before)}
                          </td>
                          <td className="py-2 font-mono break-all">
                            {showValue(r.after)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>
            </div>
          )}
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

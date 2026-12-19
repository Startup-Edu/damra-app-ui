import { useState } from "react"
import { AlertTriangle, CheckCircle2, Loader2, Minus, Plus } from "lucide-react"
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { formatDateTime } from "@/lib/datetime"
import { useLastValue, useResetOnOpen } from "@/hooks/use-on-change"
import {
  useAdjustWalletMutation,
  useUserWalletQuery,
} from "../_hooks/useLedger"
import { txLabel } from "../_types/ledger.types"
import { CoinAmount } from "./CoinAmount"

interface Props {
  userId: string | null
  onOpenChange: (open: boolean) => void
  canAdjust: boolean
}

const newRequestId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

function Stat({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone?: "bad"
}) {
  return (
    <div className="rounded-lg border p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p
        className={
          tone === "bad"
            ? "text-lg font-semibold text-destructive tabular-nums"
            : "text-lg font-semibold tabular-nums"
        }
      >
        {value}
      </p>
    </div>
  )
}

/** One user's wallet: balance vs ledger, totals by type, recent movements, manual adjustment. */
export function WalletSheet({ userId, onOpenChange, canAdjust }: Props) {
  const open = !!userId
  const { data, isLoading, isError, refetch } = useUserWalletQuery(
    useLastValue(userId),
    open
  )
  const w = data?.data
  const adjust = useAdjustWalletMutation()

  const [direction, setDirection] = useState<"add" | "remove">("add")
  const [amount, setAmount] = useState("")
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")
  // One id per intended adjustment: a double-click or retry is applied once by the API.
  const [requestId, setRequestId] = useState(newRequestId)

  const resetForm = () => {
    setDirection("add")
    setAmount("")
    setReason("")
    setError("")
    setRequestId(newRequestId())
  }
  useResetOnOpen(open, userId, resetForm)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return
    const n = Number(amount)
    if (!Number.isInteger(n) || n <= 0)
      return setError("Enter a whole number of coins greater than zero.")
    if (n > 1_000_000)
      return setError("At most 1,000,000 coins per adjustment.")
    if (reason.trim().length < 5)
      return setError(
        "Please explain the adjustment — it is kept in the ledger and audit log."
      )
    setError("")
    adjust.mutate(
      {
        userId,
        data: {
          amount: direction === "add" ? n : -n,
          reason: reason.trim(),
          request_id: requestId,
        },
      },
      { onSuccess: resetForm, onError: (err) => setError(err.message) }
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Wallet</SheetTitle>
          <SheetDescription>
            {w ? `${w.user.name} · ${w.user.email}` : "Loading…"}
          </SheetDescription>
        </SheetHeader>

        <SheetBody>
          <div className="space-y-5">
            {isLoading ? (
              <div className="grid grid-cols-2 gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : isError || !w ? (
              <div
                role="alert"
                className="space-y-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive"
              >
                <p className="text-xs font-medium">
                  Couldn't load this wallet.
                </p>
                <Button size="sm" variant="outline" onClick={() => refetch()}>
                  Retry
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <Stat label="Balance" value={w.balance.toLocaleString()} />
                  <Stat
                    label="Ledger total"
                    value={w.ledger.toLocaleString()}
                    tone={w.difference !== 0 ? "bad" : undefined}
                  />
                  <Stat
                    label="Lifetime earnings"
                    value={w.total_earnings.toLocaleString()}
                  />
                  <Stat
                    label="Movements"
                    value={w.by_type
                      .reduce((s, t) => s + t.count, 0)
                      .toLocaleString()}
                  />
                </div>
                {!w.has_wallet ? (
                  <p className="text-xs text-muted-foreground">
                    This user hasn't opened the mobile app yet, so they have no
                    wallet.
                  </p>
                ) : w.difference === 0 ? (
                  <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="size-3.5" /> Balance matches the
                    ledger.
                  </p>
                ) : (
                  <p
                    role="alert"
                    className="flex items-start gap-1.5 text-xs text-destructive"
                  >
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                    Balance is {w.difference > 0 ? "higher" : "lower"} than the
                    ledger by {Math.abs(w.difference).toLocaleString()} coins.
                    Something changed coins without writing a transaction.
                  </p>
                )}

                {w.by_type.length > 0 && (
                  <div>
                    <h3 className="mb-2 text-xs font-semibold">By type</h3>
                    <ul className="divide-y rounded-lg border text-xs">
                      {w.by_type.map((t) => (
                        <li
                          key={t.type}
                          className="flex items-center justify-between px-3 py-1.5"
                        >
                          <span>
                            {txLabel(t.type)}{" "}
                            <span className="text-muted-foreground">
                              ×{t.count}
                            </span>
                          </span>
                          <CoinAmount value={t.total} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {canAdjust && (
                  <>
                    <Separator />
                    <form
                      data-base-ui-swipe-ignore=""
                      onSubmit={submit}
                      className="space-y-3"
                    >
                      <h3 className="text-xs font-semibold">Adjust balance</h3>
                      <div className="flex gap-2">
                        <div
                          className="inline-flex rounded-md border p-0.5"
                          role="group"
                          aria-label="Direction"
                        >
                          <Button
                            type="button"
                            size="sm"
                            variant={
                              direction === "add" ? "secondary" : "ghost"
                            }
                            aria-pressed={direction === "add"}
                            onClick={() => setDirection("add")}
                          >
                            <Plus className="size-3.5" /> Add
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant={
                              direction === "remove" ? "secondary" : "ghost"
                            }
                            aria-pressed={direction === "remove"}
                            onClick={() => setDirection("remove")}
                          >
                            <Minus className="size-3.5" /> Remove
                          </Button>
                        </div>
                        <Input
                          aria-label="Coins"
                          inputMode="numeric"
                          placeholder="Coins"
                          value={amount}
                          onChange={(e) =>
                            setAmount(e.target.value.replace(/[^\d]/g, ""))
                          }
                          disabled={adjust.isPending}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="adjust-reason">Reason</Label>
                        <Textarea
                          id="adjust-reason"
                          rows={2}
                          maxLength={300}
                          placeholder="e.g. Compensation for a crashed contest"
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          disabled={adjust.isPending}
                        />
                      </div>
                      {error && (
                        <div
                          role="alert"
                          className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-2.5 text-destructive"
                        >
                          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                          <p className="text-xs font-medium">{error}</p>
                        </div>
                      )}
                      <Button
                        type="submit"
                        size="sm"
                        disabled={adjust.isPending}
                      >
                        {adjust.isPending && (
                          <Loader2 className="size-3.5 animate-spin" />
                        )}
                        {direction === "add" ? "Add coins" : "Remove coins"}
                      </Button>
                    </form>
                  </>
                )}

                <Separator />
                <div>
                  <h3 className="mb-2 text-xs font-semibold">
                    Recent movements
                  </h3>
                  {w.recent.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No transactions yet.
                    </p>
                  ) : (
                    <ul className="divide-y rounded-lg border text-xs">
                      {w.recent.map((t) => (
                        <li
                          key={t.id}
                          className="flex items-start justify-between gap-3 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <div className="font-medium">{txLabel(t.type)}</div>
                            <div
                              className="truncate text-[11px] text-muted-foreground"
                              title={t.description}
                            >
                              {t.description}
                            </div>
                            <div className="text-[10px] text-muted-foreground tabular-nums">
                              {formatDateTime(t.created_at)}
                            </div>
                          </div>
                          <CoinAmount value={t.amount} />
                        </li>
                      ))}
                    </ul>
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

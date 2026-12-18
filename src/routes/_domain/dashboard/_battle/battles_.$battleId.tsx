import { createFileRoute, Link } from "@tanstack/react-router"
import { useState } from "react"
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  CircleDashed,
  Crown,
  XCircle,
} from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { formatDateTime } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useBattleQuery } from "./_hooks/useBattles"
import { BattleStatusBadge } from "./_components/BattleStatusBadge"
import { CancelBattleDialog } from "./_components/CancelBattleDialog"
import { BATTLE_MODE_LABEL } from "./_types/battle.types"

export const Route = createFileRoute(
  "/_domain/dashboard/_battle/battles_/$battleId"
)({
  beforeLoad: requirePermission("read:battles"),
  component: BattleDetailPage,
})

function BattleDetailPage() {
  const { battleId } = Route.useParams()
  const user = useAuthStore((s) => s.user)
  const { data, isLoading, isError } = useBattleQuery(battleId)
  const [cancelOpen, setCancelOpen] = useState(false)
  const b = data?.data

  if (isLoading) return <Skeleton className="h-64 w-full" />
  if (isError || !b) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Battle not found</AlertTitle>
        <AlertDescription>
          <Link to="/dashboard/battles" className="underline">
            Back to battles
          </Link>
        </AlertDescription>
      </Alert>
    )
  }
  const cancellable =
    can(user, "update:battles") &&
    (b.status === "WAITING" || b.status === "IN_PROGRESS")

  return (
    <div className="animate-fade-in space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <Link
            to="/dashboard/battles"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> Battles
          </Link>
          <h1 className="font-mono text-xl font-bold">{b.room_code}</h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <BattleStatusBadge status={b.status} />
            <span>{BATTLE_MODE_LABEL[b.mode]}</span>
            <span>
              · {b.question_count || b.questions_per_battle} questions
            </span>
            <span>
              ·{" "}
              {b.entry_coins > 0
                ? `${b.entry_coins} coins entry (${b.coins_wagered} pooled)`
                : "Free"}
            </span>
            <span>· Host {b.host.name}</span>
            <span>· Created {formatDateTime(b.created_at)}</span>
          </div>
        </div>
        {cancellable && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setCancelOpen(true)}
          >
            <Ban className="mr-1.5 size-3.5" /> Cancel & refund
          </Button>
        )}
      </div>

      {b.status === "CANCELLED" && (
        <Alert>
          <AlertTitle>Cancelled {formatDateTime(b.cancelled_at)}</AlertTitle>
          <AlertDescription>
            {b.cancelled_by ? `By ${b.cancelled_by.name}. ` : ""}
            {b.cancel_reason ? `Reason: ${b.cancel_reason}. ` : ""}
            {b.entry_coins > 0 ? "Entry fees were refunded." : ""}
          </AlertDescription>
        </Alert>
      )}

      <Card className="py-0">
        <CardHeader className="pt-5">
          <CardTitle className="text-sm">Leaderboard</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Answers</TableHead>
                  <TableHead>Finished</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {b.leaderboard.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-sm text-muted-foreground"
                    >
                      Nobody has joined this room.
                    </TableCell>
                  </TableRow>
                ) : (
                  b.leaderboard.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-semibold tabular-nums">
                        {p.position}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                          {p.user.name ?? "—"}
                          {p.is_winner && (
                            <Crown
                              className="size-3.5 text-amber-500"
                              aria-label="Winner"
                            />
                          )}
                          {p.is_host && (
                            <span className="text-[10px] font-normal text-muted-foreground">
                              (host)
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {p.user.email}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs tabular-nums">
                        {p.score}{" "}
                        <span className="text-muted-foreground">
                          ({p.correct}/{p.answered} correct)
                        </span>
                      </TableCell>
                      <TableCell>
                        <ol
                          className="flex gap-1"
                          aria-label="Answers per question"
                        >
                          {p.answers.map((a, i) => {
                            const Icon = !a.answered
                              ? CircleDashed
                              : a.is_correct
                                ? CheckCircle2
                                : XCircle
                            const text = !a.answered
                              ? "not answered"
                              : a.is_correct
                                ? "correct"
                                : "wrong"
                            return (
                              <li
                                key={a.question_id}
                                title={`Q${i + 1}: ${text}`}
                              >
                                <Icon
                                  aria-hidden
                                  className={`size-4 ${!a.answered ? "text-muted-foreground/50" : a.is_correct ? "text-emerald-600" : "text-destructive"}`}
                                />
                                <span className="sr-only">
                                  Question {i + 1} {text}
                                </span>
                              </li>
                            )
                          })}
                        </ol>
                      </TableCell>
                      <TableCell className="text-xs tabular-nums">
                        {formatDateTime(p.finished_at)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <CancelBattleDialog
        battle={
          cancelOpen
            ? {
                id: b.id,
                room_code: b.room_code,
                entry_coins: b.entry_coins,
                participants: b.leaderboard.length,
              }
            : null
        }
        onOpenChange={setCancelOpen}
      />
    </div>
  )
}

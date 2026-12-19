import { createFileRoute, Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { Ban, CheckCircle2, CircleDashed, Crown, XCircle } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { formatDateTime } from "@/lib/datetime"
import { useAuthStore } from "@/store/useAuthStore"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { DataTable, type DataTableColumn } from "@/components/ui/shared"
import { useBattleQuery } from "./_hooks/useBattles"
import { BattleStatusBadge } from "./_components/BattleStatusBadge"
import { CancelBattleDialog } from "./_components/CancelBattleDialog"
import {
  BATTLE_MODE_LABEL,
  type BattleLeaderboardRow,
} from "./_types/battle.types"

export const Route = createFileRoute(
  "/_domain/dashboard/_battle/battles_/$battleId"
)({
  beforeLoad: requirePermission("read:battles"),
  component: BattleDetailPage,
})

function BattleDetailPage() {
  const { battleId } = Route.useParams()
  const user = useAuthStore((s) => s.user)
  const { data, isLoading, isError, refetch } = useBattleQuery(battleId)
  const [cancelOpen, setCancelOpen] = useState(false)
  const b = data?.data

  const columns = useMemo<DataTableColumn<BattleLeaderboardRow>[]>(
    () => [
      {
        id: "rank",
        header: "Rank",
        headClassName: "w-16",
        cell: (p) => <span className="font-medium">{p.position}</span>,
      },
      {
        id: "player",
        header: "Player",
        mobile: "title",
        cell: (p) => (
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 font-medium">
              <span>{p.user.name ?? "—"}</span>
              {p.is_winner && (
                <Crown
                  className="size-4 text-warning"
                  aria-label="Winner"
                />
              )}
              {p.is_host && (
                <span className="text-xs font-normal text-muted-foreground">
                  (host)
                </span>
              )}
            </div>
            <div className="truncate text-xs font-normal text-muted-foreground">
              {p.user.email}
            </div>
          </div>
        ),
      },
      {
        id: "score",
        header: "Score",
        align: "right",
        cell: (p) => (
          <span className="tabular-nums">
            {p.score}{" "}
            <span className="text-muted-foreground">
              ({p.correct}/{p.answered} correct)
            </span>
          </span>
        ),
      },
      {
        id: "answers",
        header: "Answers",
        cell: (p) => (
          <ol className="flex flex-wrap gap-1" aria-label="Answers per question">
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
                <li key={a.question_id} title={`Q${i + 1}: ${text}`}>
                  <Icon
                    aria-hidden
                    className={`size-4 ${!a.answered ? "text-muted-foreground/50" : a.is_correct ? "text-success" : "text-destructive"}`}
                  />
                  <span className="sr-only">
                    Question {i + 1} {text}
                  </span>
                </li>
              )
            })}
          </ol>
        ),
      },
      {
        id: "finished",
        header: "Finished",
        cell: (p) => (
          <span className="tabular-nums">{formatDateTime(p.finished_at)}</span>
        ),
      },
    ],
    []
  )

  if (isLoading) {
    return (
      <div aria-busy className="space-y-5">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }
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
    <>
      <PageHeader
        back={{ to: "/dashboard/battles", label: "Battles" }}
        title={<span className="font-mono">{b.room_code}</span>}
        meta={
          <>
            <BattleStatusBadge status={b.status} />
            <span>{BATTLE_MODE_LABEL[b.mode]}</span>
            <span>{b.question_count || b.questions_per_battle} questions</span>
            <span>
              {b.entry_coins > 0
                ? `${b.entry_coins} coins entry (${b.coins_wagered} pooled)`
                : "Free"}
            </span>
            <span>Host {b.host.name}</span>
            <span>Created {formatDateTime(b.created_at)}</span>
          </>
        }
      >
        {cancellable && (
          <Button variant="destructive" onClick={() => setCancelOpen(true)}>
            <Ban /> Cancel & refund
          </Button>
        )}
      </PageHeader>

      <div className="space-y-5">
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

        <Card>
          <CardHeader>
            <CardTitle>Leaderboard</CardTitle>
          </CardHeader>
          <DataTable
            columns={columns}
            rows={b.leaderboard}
            getRowId={(p) => p.id}
            isLoading={false}
            isError={false}
            onRetry={() => refetch()}
            empty={{
              title: "Nobody has joined this room",
              description: "Players appear here once they join.",
            }}
          />
        </Card>
      </div>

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
    </>
  )
}

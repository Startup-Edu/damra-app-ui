import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  AlertTriangle,
  Check,
  Copy,
  Info,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  ConfirmationModal,
  DataTable,
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useResetOnOpen } from "@/hooks/use-on-change"
import { formatDateTime } from "@/lib/datetime"
import {
  useApiTokensQuery,
  useCreateApiTokenMutation,
  useDeleteApiTokenMutation,
  useRotateApiTokenMutation,
  type ApiTokenItem,
  type IssuedToken,
} from "../_hooks/useSettings"

const PAGE_SIZE = 10
const isExpired = (t: ApiTokenItem) =>
  !!t.expired_date && new Date(t.expired_date).getTime() < Date.now()

/** Shows a freshly issued secret exactly once. */
function RevealTokenDialog({
  token,
  onClose,
}: {
  token: IssuedToken | null
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  useResetOnOpen(!!token, token, () => setCopied(false))
  const copy = async () => {
    if (!token) return
    try {
      await navigator.clipboard.writeText(token.token)
      setCopied(true)
    } catch {
      toast.error("Couldn't copy — select the token and copy it manually.")
    }
  }
  return (
    <Dialog open={!!token} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Copy your token now</DialogTitle>
          <DialogDescription>
            This is the only time “{token?.name}” is shown. Store it in a secret
            manager; if it's lost, rotate the token to get a new one.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <Input
            readOnly
            value={token?.token ?? ""}
            className="font-mono text-xs"
            aria-label="API token"
            onFocus={(e) => e.currentTarget.select()}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={copy}
            aria-label="Copy token"
          >
            {copied ? (
              <Check className="size-4" />
            ) : (
              <Copy className="size-4" />
            )}
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Send it as{" "}
          <code className="rounded-xs bg-muted px-1">
            Authorization: ApiKey &lt;token&gt;
          </code>
          .
          {token?.expired_date
            ? ` Expires ${formatDateTime(token.expired_date)}.`
            : " No expiry date."}
        </p>
        <DialogFooter>
          <Button onClick={onClose}>I've saved it</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function CreateTokenDialog({
  open,
  onOpenChange,
  onIssued,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onIssued: (t: IssuedToken) => void
}) {
  const [name, setName] = useState("")
  const [expiry, setExpiry] = useState("")
  const [error, setError] = useState("")
  const create = useCreateApiTokenMutation()
  useResetOnOpen(open, null, () => {
    setName("")
    setExpiry("")
    setError("")
  })
  const today = new Date().toISOString().slice(0, 10)
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim())
      return setError("Give the token a name so you can recognise it later.")
    if (expiry && expiry <= today)
      return setError("The expiry date must be in the future.")
    create.mutate(
      { name: name.trim(), expired_date: expiry || undefined },
      {
        onSuccess: (res) => {
          onOpenChange(false)
          onIssued(res.data)
        },
        onError: (err) => setError(err.message),
      }
    )
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form
          data-base-ui-swipe-ignore=""
          onSubmit={submit}
          className="space-y-4"
        >
          <DialogHeader>
            <DialogTitle>New API token</DialogTitle>
            <DialogDescription>
              The token acts with your account's permissions.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="token-name">Name</Label>
            <Input
              id="token-name"
              maxLength={100}
              placeholder="e.g. School SIS sync"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={create.isPending}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="token-expiry">Expires on (optional)</Label>
            <Input
              id="token-expiry"
              type="date"
              min={today}
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              disabled={create.isPending}
              className="max-w-48"
            />
          </div>
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p className="text-xs font-medium">{error}</p>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={create.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Loader2 className="size-4 animate-spin" />}
              Create token
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ApiTokensPanel({
  canCreate,
  canRotate,
  canDelete,
}: {
  canCreate: boolean
  canRotate: boolean
  canDelete: boolean
}) {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const debounced = useDebouncedValue(search, 350)
  const [creating, setCreating] = useState(false)
  const [issued, setIssued] = useState<IssuedToken | null>(null)
  const [toRotate, setToRotate] = useState<ApiTokenItem | null>(null)
  const [toDelete, setToDelete] = useState<ApiTokenItem | null>(null)
  const { data, isLoading, isFetching, isError, refetch } = useApiTokensQuery({
    page,
    limit: PAGE_SIZE,
    search: debounced || undefined,
  })
  const rotate = useRotateApiTokenMutation()
  const remove = useDeleteApiTokenMutation()

  const columns = useMemo<DataTableColumn<ApiTokenItem>[]>(
    () => [
      {
        id: "name",
        header: "Name",
        cell: (t) => (
          <div className="flex items-center gap-2 text-xs">
            <KeyRound className="size-3.5 text-muted-foreground" aria-hidden />
            <span className="font-medium">{t.name}</span>
            {t.default_data && <Badge variant="outline">System</Badge>}
          </div>
        ),
      },
      {
        id: "owner",
        header: "Owner",
        cell: (t) => (
          <div className="min-w-0 text-xs">
            <div className="truncate">{t.user?.name ?? "—"}</div>
            <div className="truncate text-[10px] text-muted-foreground">
              {t.user?.email}
            </div>
          </div>
        ),
      },
      {
        id: "expiry",
        header: "Expires",
        cell: (t) =>
          isExpired(t) ? (
            <Badge variant="destructive">Expired</Badge>
          ) : (
            <span className="text-xs tabular-nums">
              {t.expired_date ? formatDateTime(t.expired_date) : "Never"}
            </span>
          ),
      },
      {
        id: "updated",
        header: "Last issued",
        cell: (t) => (
          <span className="text-xs tabular-nums">
            {formatDateTime(t.updated_at)}
          </span>
        ),
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headClassName: "text-right",
        cellClassName: "text-right",
        cell: (t) => (
          <div className="flex justify-end gap-1">
            {canRotate && !t.default_data && !isExpired(t) && (
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                title="Rotate (new secret)"
                onClick={() => setToRotate(t)}
              >
                <RefreshCw className="size-4" />
                <span className="sr-only">Rotate {t.name}</span>
              </Button>
            )}
            {canDelete && !t.default_data && (
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-destructive"
                title="Revoke"
                onClick={() => setToDelete(t)}
              >
                <Trash2 className="size-4" />
                <span className="sr-only">Revoke {t.name}</span>
              </Button>
            )}
          </div>
        ),
      },
    ],
    [canRotate, canDelete]
  )

  return (
    <div className="space-y-4">
      <div
        role="note"
        className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3 text-xs"
      >
        <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <p>
          <span className="font-medium">
            No endpoint accepts API tokens yet.
          </span>{" "}
          Tokens can be issued and managed here, but they can't call the API
          until token authentication and per-token scopes are switched on
          (security backlog SEC-05). Until then a token can't be used for
          anything.
        </p>
      </div>
      <Card className="py-0">
        <TableToolbar
          searchPlaceholder="Search tokens…"
          searchValue={search}
          onSearchChange={(v) => {
            setSearch(v)
            setPage(1)
          }}
          actions={
            canCreate ? (
              <Button
                size="sm"
                className="h-9"
                onClick={() => setCreating(true)}
              >
                <Plus className="size-4" /> New token
              </Button>
            ) : undefined
          }
          onRefresh={() => refetch()}
          isRefreshing={isFetching}
        />
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            rows={data?.data ?? []}
            getRowId={(t) => t.id}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            searchQuery={debounced || undefined}
            onClearSearch={() => setSearch("")}
            empty={{
              title: "No API tokens",
              description: "Create one for a server-to-server integration.",
            }}
            pagination={{
              page,
              totalPages: data?.total_pages ?? 1,
              totalElements: data?.total_elements ?? 0,
              pageSize: PAGE_SIZE,
              onPageChange: setPage,
              itemLabel: "tokens",
            }}
          />
        </CardContent>
      </Card>

      <CreateTokenDialog
        open={creating}
        onOpenChange={setCreating}
        onIssued={setIssued}
      />
      <RevealTokenDialog token={issued} onClose={() => setIssued(null)} />
      <ConfirmationModal
        open={!!toRotate}
        onOpenChange={(o) => !o && setToRotate(null)}
        variant="warning"
        title={`Rotate “${toRotate?.name}”?`}
        description="A new secret is issued and the current one stops working immediately. Anything using the old secret must be updated."
        confirmText="Rotate"
        isPending={rotate.isPending}
        onConfirm={() =>
          toRotate &&
          rotate.mutate(toRotate.id, {
            onSuccess: (res) => {
              setToRotate(null)
              setIssued(res.data)
            },
          })
        }
      />
      <ConfirmationModal
        variant="destructive"
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Revoke “${toDelete?.name}”?`}
        description="The token stops working for good. This can't be undone."
        confirmText="Revoke"
        isPending={remove.isPending}
        onConfirm={() =>
          toDelete &&
          remove.mutate(toDelete.id, { onSuccess: () => setToDelete(null) })
        }
      />
    </div>
  )
}

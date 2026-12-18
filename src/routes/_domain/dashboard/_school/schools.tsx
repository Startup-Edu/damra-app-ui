import { createFileRoute } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { MapPin, Plus, School as SchoolIcon } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { ActionButton } from "@/components/ui/action-button"
import {
  ConfirmationModal,
  ActiveBadge,
  DataTable,
  SearchableSelect,
  TableToolbar,
  type DataTableColumn,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { CAMBODIA_PROVINCES } from "@/lib/provinces"
import { useDeleteSchoolMutation, useSchoolsQuery } from "./_hooks/useSchools"
import { SchoolDialog } from "./_components/SchoolDialog"
import type { SchoolItem } from "./_types/school.types"

export const Route = createFileRoute("/_domain/dashboard/_school/schools")({
  beforeLoad: requirePermission("read:schools"),
  component: SchoolsPage,
})

const PAGE_SIZE = 10
const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
]
const PROVINCE_OPTIONS = CAMBODIA_PROVINCES.map((p) => ({ value: p, label: p }))

function SchoolLogo({ url, name }: { url: string | null; name: string }) {
  const [broken, setBroken] = useState(false)
  return (
    <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted/40">
      {url && !broken ? (
        <img
          src={url}
          alt=""
          aria-label={name}
          className="size-full object-contain"
          onError={() => setBroken(true)}
        />
      ) : (
        <SchoolIcon className="size-4 text-muted-foreground" />
      )}
    </div>
  )
}

function SchoolsPage() {
  const user = useAuthStore((s) => s.user)
  const canCreate = can(user, "create:schools")
  const canUpdate = can(user, "update:schools")
  const canDelete = can(user, "delete:schools")

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [province, setProvince] = useState("")
  const [status, setStatus] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<SchoolItem | null>(null)
  const [toDelete, setToDelete] = useState<SchoolItem | null>(null)

  const { data, isLoading, isFetching, isError, refetch } = useSchoolsQuery({
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch,
    province: province || undefined,
    isActive: status ? status === "active" : undefined,
  })
  const deleteMutation = useDeleteSchoolMutation()
  const schools = data?.data ?? []

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const columns = useMemo<DataTableColumn<SchoolItem>[]>(
    () => [
      {
        id: "school",
        header: "School",
        skeleton: (
          <div className="flex items-center gap-3">
            <Skeleton className="size-8 rounded-md" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
        ),
        cell: (s) => (
          <div className="flex items-center gap-3">
            <SchoolLogo url={s.logo_url} name={s.name_en} />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold">{s.name_en}</div>
              <div className="truncate text-[10px] font-medium text-muted-foreground">
                {s.name_kh}
              </div>
            </div>
          </div>
        ),
      },
      {
        id: "province",
        header: "Province",
        cell: (s) =>
          s.province ? (
            <span className="inline-flex items-center gap-1 text-xs">
              <MapPin className="size-3 text-muted-foreground" />
              {s.province}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "contact",
        header: "Contact",
        cellClassName: "max-w-[220px]",
        cell: (s) =>
          s.email || s.contact_number ? (
            <div className="space-y-0.5 text-xs">
              {s.email && <div className="truncate">{s.email}</div>}
              {s.contact_number && (
                <div className="text-[10px] text-muted-foreground">
                  {s.contact_number}
                </div>
              )}
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "status",
        header: "Status",
        skeleton: <Skeleton className="h-5 w-14 rounded-full" />,
        cell: (s) => <ActiveBadge active={s.is_active} />,
      },
      {
        id: "actions",
        header: <span className="sr-only">Actions</span>,
        headClassName: "w-[110px] text-right",
        cellClassName: "text-right",
        skeleton: <Skeleton className="ml-auto h-8 w-16 rounded-md" />,
        cell: (s) => (
          <div className="flex justify-end gap-1">
            {canUpdate && (
              <ActionButton
                actionType="edit"
                tooltip="Edit school"
                onClick={() => {
                  setEditing(s)
                  setDialogOpen(true)
                }}
              />
            )}
            {canDelete && (
              <ActionButton
                actionType="delete"
                tooltip="Delete school"
                onClick={() => setToDelete(s)}
              />
            )}
          </div>
        ),
      },
    ],
    [canUpdate, canDelete]
  )

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Schools"
        description="Schools that teachers belong to and that exams, contests and quiz packages can target."
      >
        {canCreate && (
          <Button onClick={openCreate}>
            <Plus className="mr-1.5 size-4" /> Add School
          </Button>
        )}
      </PageHeader>

      <Card className="py-0">
        <TableToolbar
          searchPlaceholder="Search by English or Khmer name, or province…"
          searchValue={search}
          onSearchChange={(v) => {
            setSearch(v)
            setPage(1)
          }}
          filters={
            <>
              <SearchableSelect
                options={PROVINCE_OPTIONS}
                value={province}
                onChange={(v) => {
                  setProvince(v)
                  setPage(1)
                }}
                placeholder="All provinces"
                searchPlaceholder="Search provinces…"
                triggerClassName="w-[180px]"
              />
              <SearchableSelect
                options={STATUS_OPTIONS}
                value={status}
                onChange={(v) => {
                  setStatus(v)
                  setPage(1)
                }}
                placeholder="Any status"
                triggerClassName="w-[140px]"
              />
            </>
          }
          onRefresh={() =>
            refetch().then(() => toast.success("Schools refreshed"))
          }
          isRefreshing={isFetching}
        />
        <CardContent className="p-0">
          <DataTable
            columns={columns}
            rows={schools}
            getRowId={(s) => s.id}
            isLoading={isLoading}
            isError={isError}
            onRetry={() => refetch()}
            searchQuery={debouncedSearch || undefined}
            onClearSearch={() => {
              setSearch("")
              setPage(1)
            }}
            empty={{
              title:
                province || status
                  ? "No schools match these filters"
                  : "No schools yet",
              description:
                province || status
                  ? "Try another province or status."
                  : "Add the schools your teachers and students belong to.",
              actionLabel:
                canCreate && !province && !status ? "Add School" : undefined,
              actionIcon: Plus,
              onAction:
                canCreate && !province && !status ? openCreate : undefined,
            }}
            pagination={{
              page,
              totalPages: data?.total_pages ?? 1,
              totalElements: data?.total_elements ?? 0,
              pageSize: PAGE_SIZE,
              onPageChange: setPage,
              itemLabel: "schools",
            }}
          />
        </CardContent>
      </Card>

      <SchoolDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        school={editing}
      />

      <ConfirmationModal
        variant="destructive"
        title="Delete this school?"
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        description={
          <>
            Delete <span className="font-semibold">“{toDelete?.name_en}”</span>?
            Schools still used by quiz packages or learning paths can't be
            deleted — deactivate them instead.
          </>
        }
        onConfirm={() =>
          toDelete &&
          deleteMutation.mutate(toDelete.id, {
            onSuccess: () => setToDelete(null),
          })
        }
        isPending={deleteMutation.isPending}
        confirmText="Delete School"
      />
    </div>
  )
}

import { createFileRoute } from "@tanstack/react-router"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Plus, School as SchoolIcon } from "lucide-react"
import { requirePermission } from "@/lib/route-guards"
import { can } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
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
    <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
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

const Empty = () => <span className="text-muted-foreground">—</span>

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

  const activeFilterCount = [province, status].filter(Boolean).length
  const resetFilters = () => {
    setProvince("")
    setStatus("")
    setPage(1)
  }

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
              <div className="font-medium">{s.name_en}</div>
              <div className="text-xs font-normal text-muted-foreground">
                {s.name_kh}
              </div>
            </div>
          </div>
        ),
      },
      {
        id: "province",
        header: "Province",
        cell: (s) => s.province ?? <Empty />,
      },
      {
        id: "contact",
        header: "Contact",
        cell: (s) =>
          s.email || s.contact_number ? (
            <>
              {s.email && <div>{s.email}</div>}
              {s.contact_number && (
                <div className="text-xs text-muted-foreground">
                  {s.contact_number}
                </div>
              )}
            </>
          ) : (
            <Empty />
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
        header: "Actions",
        skeleton: <Skeleton className="ml-auto h-8 w-16" />,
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
    <>
      <PageHeader
        title="Schools"
        description="Schools that teachers belong to and that exams, contests and quiz packages can target."
      >
        {canCreate && (
          <Button onClick={openCreate}>
            <Plus /> Add school
          </Button>
        )}
      </PageHeader>

      <Card>
        <TableToolbar
          searchPlaceholder="Search name or province"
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
                searchPlaceholder="Search provinces"
                triggerClassName="w-48"
              />
              <SearchableSelect
                options={STATUS_OPTIONS}
                value={status}
                onChange={(v) => {
                  setStatus(v)
                  setPage(1)
                }}
                placeholder="Any status"
                triggerClassName="w-36"
              />
            </>
          }
          activeFilterCount={activeFilterCount}
          onResetFilters={resetFilters}
          onRefresh={() =>
            refetch().then(() => toast.success("Schools refreshed"))
          }
          isRefreshing={isFetching}
        />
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
          isFiltered={activeFilterCount > 0}
          onResetFilters={resetFilters}
          empty={{
            title: "No schools yet",
            description:
              "Add the schools your teachers and students belong to.",
            actionLabel: canCreate ? "Add school" : undefined,
            onAction: canCreate ? openCreate : undefined,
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
            <span className="font-medium text-foreground">
              {toDelete?.name_en}
            </span>{" "}
            will be removed. Schools still used by quiz packages or learning
            paths can't be deleted; make them inactive instead.
          </>
        }
        onConfirm={() =>
          toDelete &&
          deleteMutation.mutate(toDelete.id, {
            onSuccess: () => setToDelete(null),
          })
        }
        isPending={deleteMutation.isPending}
        confirmText="Delete school"
      />
    </>
  )
}

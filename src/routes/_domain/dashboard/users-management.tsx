import { createFileRoute } from "@tanstack/react-router"
import { requirePermission } from "@/lib/route-guards"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/ui/page-header"
import { Avatar } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import {
  ConfirmationModal,
  EmptyStateRow,
  SearchableSelect,
  TableToolbar,
  DataTablePagination,
} from "@/components/ui/shared"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { Plus, Wallet } from "lucide-react"
import { can } from "@/lib/permissions"
import { useAuthStore } from "@/store/useAuthStore"
import { WalletSheet } from "./_ledger/_components/WalletSheet"
import { ActionButton } from "@/components/ui/action-button"
import {
  useDeleteUserMutation,
  useRolesDropdownQuery,
  useUsersQuery,
} from "./_user/_hooks/useUsers"
import type { UserItem } from "./_user/_types/users.types"
import { UserDialog } from "./_user/_components/UserDialog"
import { toast } from "sonner"

export const Route = createFileRoute("/_domain/dashboard/users-management")({
  beforeLoad: requirePermission("read:users"),
  component: UsersManagementPage,
})

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
]

function UsersManagementPage() {
  const me = useAuthStore((s) => s.user)
  const canReadWallets = can(me, "read:wallets")
  const canReadRoles = can(me, "read:roles")
  const canAdjustWallets = can(me, "update:wallets")
  const [walletUser, setWalletUser] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [search, setSearch] = useState("")
  const debouncedSearch = useDebouncedValue(search, 350)
  const [roleId, setRoleId] = useState("")
  const [status, setStatus] = useState("")
  const [rolesOpened, setRolesOpened] = useState(false)
  const roles = useRolesDropdownQuery(rolesOpened)

  const activeFilterCount = [roleId, status].filter(Boolean).length
  const resetFilters = () => {
    setRoleId("")
    setStatus("")
    setPage(1)
  }

  // Dialog triggers
  const [dialogOpen, setDialogOpen] = useState(false)
  const [activeUser, setActiveUser] = useState<UserItem | null>(null)

  const [deleteAlertOpen, setDeleteAlertOpen] = useState(false)
  const [userToDelete, setUserToDelete] = useState<UserItem | null>(null)

  // Fetch users with React Query
  const { data, isLoading, isFetching, isError, refetch } = useUsersQuery({
    page,
    limit,
    search: debouncedSearch,
    roleId: roleId || undefined,
    isActive: status ? status === "active" : undefined,
  })
  const deleteMutation = useDeleteUserMutation()

  const response = data
  const users = response?.data || []
  const totalElements = response?.total_elements || 0
  const totalPages = response?.total_pages || 1

  const handleAdd = () => {
    setActiveUser(null)
    setDialogOpen(true)
  }

  const handleEdit = (user: UserItem) => {
    setActiveUser(user)
    setDialogOpen(true)
  }

  const handleDeleteTrigger = (user: UserItem) => {
    setUserToDelete(user)
    setDeleteAlertOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (userToDelete) {
      deleteMutation.mutate(userToDelete.id, {
        onSuccess: () => {
          setDeleteAlertOpen(false)
          setUserToDelete(null)
        },
      })
    }
  }

  return (
    <div className="text-foreground">
      {/* Page Header */}
      <PageHeader
        title="Users Management"
        description="Manage system access, user roles, authentication status, and details."
      >
        {/* Add User button */}
        <Button onClick={handleAdd}>
          <Plus className="mr-1.5 size-4" /> Add User
        </Button>
      </PageHeader>

      {/* Main Content Card */}
      <Card className="py-0">
        {/* Toolbar */}
        <TableToolbar
          searchPlaceholder="Search users by name or email..."
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val)
            setPage(1)
          }}
          filters={
            <>
              {canReadRoles && (
                <SearchableSelect
                  options={(roles.data?.data ?? []).map((role) => ({
                    value: role.id,
                    label: role.name,
                  }))}
                  isLoading={roles.isLoading}
                  onOpen={() => setRolesOpened(true)}
                  value={roleId}
                  onChange={(id) => {
                    setRoleId(id)
                    setPage(1)
                  }}
                  sortable="asc"
                  placeholder="All roles"
                  searchPlaceholder="Search roles"
                  triggerClassName="w-44"
                />
              )}
              <SearchableSelect
                options={STATUS_OPTIONS}
                value={status}
                onChange={(value) => {
                  setStatus(value)
                  setPage(1)
                }}
                placeholder="Any status"
                triggerClassName="w-36"
              />
            </>
          }
          activeFilterCount={activeFilterCount}
          onResetFilters={resetFilters}
          onRefresh={() => {
            refetch().then(() => {
              toast.success("User list refreshed successfully")
            })
          }}
          isRefreshing={isFetching}
        />

        <CardContent className="p-0">
          <div className="relative w-full overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>User</TableHead>
                  <TableHead>Email Address</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  // Loading state using Skeleton components
                  Array.from({ length: 5 }).map((_, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-3">
                          <Skeleton className="size-9 rounded-full" />
                          <Skeleton className="h-4 w-28" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-40" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-16 rounded-full" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-5 w-14 rounded-full" />
                      </TableCell>
                      <TableCell className="pr-6">
                        <div className="flex justify-end gap-2">
                          <Skeleton className="size-8 rounded-md" />
                          <Skeleton className="size-8 rounded-md" />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : isError ? (
                  <EmptyStateRow
                    colSpan={5}
                    variant="error"
                    onAction={() => refetch()}
                  />
                ) : users.length === 0 ? (
                  debouncedSearch ? (
                    <EmptyStateRow
                      colSpan={5}
                      variant="search"
                      searchQuery={debouncedSearch}
                      onClear={() => {
                        setSearch("")
                        setPage(1)
                      }}
                    />
                  ) : activeFilterCount > 0 ? (
                    <EmptyStateRow
                      colSpan={5}
                      variant="filter"
                      onClear={resetFilters}
                    />
                  ) : (
                    <EmptyStateRow
                      colSpan={5}
                      variant="empty"
                      title="No users registered yet"
                      description="Create your first administrative or system user to get started."
                      actionLabel="Add User"
                      actionIcon={Plus}
                      onAction={handleAdd}
                    />
                  )
                ) : (
                  // Data state
                  users.map((user) => (
                    <TableRow key={user.id}>
                      {/* User Column with Avatar */}
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} />
                          <div className="text-xs font-semibold text-foreground">
                            {user.name}
                            {user.default_data && (
                              <Badge
                                variant="outline"
                                className="ml-1.5 h-4 rounded-sm px-1.5 py-0 text-[9px] font-medium"
                              >
                                Default
                              </Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Email Column */}
                      <TableCell className="text-muted-foreground">
                        {user.email}
                      </TableCell>

                      {/* Roles Column */}
                      <TableCell>
                        <div className="flex flex-wrap gap-1.5">
                          {user.roles &&
                            user.roles.map((role) => (
                              <Badge key={role.id} variant="warning">
                                {role.name}
                              </Badge>
                            ))}
                        </div>
                      </TableCell>

                      {/* Status Column */}
                      <TableCell>
                        {user.is_active ? (
                          <Badge variant="success">Active</Badge>
                        ) : (
                          <Badge variant="destructive">Inactive</Badge>
                        )}
                      </TableCell>

                      {/* Actions Column */}
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          {canReadWallets && (
                            <ActionButton
                              actionType="view"
                              icon={Wallet}
                              tooltip="Wallet"
                              onClick={() => setWalletUser(user.id)}
                            />
                          )}
                          <ActionButton
                            actionType="edit"
                            tooltip="Edit User"
                            onClick={() => handleEdit(user)}
                          />
                          <ActionButton
                            actionType="delete"
                            tooltip="Delete User"
                            onClick={() => handleDeleteTrigger(user)}
                            disabled={user.default_data}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Footer */}
          {!isLoading && !isError && users.length > 0 && (
            <DataTablePagination
              currentPage={page}
              totalPages={totalPages}
              totalElements={totalElements}
              pageSize={limit}
              onPageChange={setPage}
              itemLabel="users"
            />
          )}
        </CardContent>
      </Card>

      {/* User Create/Edit Dialog Form */}
      <UserDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={activeUser}
      />

      <WalletSheet
        userId={walletUser}
        onOpenChange={(o) => !o && setWalletUser(null)}
        canAdjust={canAdjustWallets}
      />

      {/* User Delete Confirmation Dialog */}
      <ConfirmationModal
        variant="destructive"
        title="Delete this user?"
        open={deleteAlertOpen}
        onOpenChange={setDeleteAlertOpen}
        description={
          <>
            This will permanently delete the user{" "}
            <span className="font-semibold text-foreground">
              "{userToDelete?.name}"
            </span>{" "}
            ({userToDelete?.email}). All their profile data will be removed and
            their active sessions invalidated. This operation cannot be undone.
          </>
        }
        onConfirm={handleDeleteConfirm}
        isPending={deleteMutation.isPending}
        confirmText="Delete User"
      />
    </div>
  )
}

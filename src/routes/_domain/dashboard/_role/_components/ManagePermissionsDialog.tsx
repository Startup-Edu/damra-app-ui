import { useState, useMemo } from "react"
import { useOnChange } from "@/hooks/use-on-change"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { SearchInput } from "@/components/ui/shared"
import {
  useRolePermissionsQuery,
  useUpdateRolePermissionsMutation,
} from "../_hooks/useRolesPermissions"
import { Loader2, ShieldAlert, CheckSquare, Square, Shield } from "lucide-react"
import { cn } from "@/lib/utils"

interface ManagePermissionsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  roleId: string
  roleName: string
}

export function ManagePermissionsDialog({
  open,
  onOpenChange,
  roleId,
  roleName,
}: ManagePermissionsDialogProps) {
  const { data, isLoading, isError, refetch } = useRolePermissionsQuery(
    roleId,
    open
  )
  const updateMutation = useUpdateRolePermissionsMutation()

  const [permissionStates, setPermissionStates] = useState<
    Map<string, boolean>
  >(new Map())
  const [search, setSearch] = useState("")

  useOnChange([data], () => {
    if (data?.success && data?.data?.permissions) {
      const initialMap = new Map<string, boolean>()
      data.data.permissions.forEach((p) => {
        const assigned = Boolean(p.status ?? p.is_assigned ?? false)
        initialMap.set(p.id, assigned)
      })
      setPermissionStates(initialMap)
    } else {
      setPermissionStates(new Map())
    }
  })

  const handleToggle = (id: string) => {
    setPermissionStates((prev) => {
      const next = new Map(prev)
      next.set(id, !next.get(id))
      return next
    })
  }

  const handleToggleGroup = (
    permsInGroup: Array<{ id: string }>,
    targetStatus: boolean
  ) => {
    setPermissionStates((prev) => {
      const next = new Map(prev)
      permsInGroup.forEach((p) => next.set(p.id, targetStatus))
      return next
    })
  }

  const handleSelectAll = (targetStatus: boolean) => {
    const targetPerms = search.trim() ? filteredPermissions : allPermissions
    if (targetPerms.length === 0) return
    setPermissionStates((prev) => {
      const next = new Map(prev)
      targetPerms.forEach((p) => next.set(p.id, targetStatus))
      return next
    })
  }

  const handleSave = () => {
    if (!data?.data?.permissions) return
    const payload = Array.from(permissionStates.entries()).map(
      ([id, status]) => {
        const perm = allPermissions.find((p) => p.id === id)
        return {
          id,
          status,
          name: perm?.name || "",
        }
      }
    )

    updateMutation.mutate(
      { roleId, permissions: payload },
      {
        onSuccess: (res) => {
          if (res.success) onOpenChange(false)
        },
      }
    )
  }

  const allPermissions = useMemo(
    () => data?.data?.permissions || [],
    [data?.data?.permissions]
  )

  const filteredPermissions = useMemo(() => {
    if (!search.trim()) return allPermissions
    const searchLower = search.toLowerCase()
    return allPermissions.filter((p) => {
      const parts = p.name?.includes(":") ? p.name.split(":") : []
      const permAction = (
        p.action || (parts.length > 0 ? parts[0] : "")
      ).toLowerCase()
      const permResource = (
        p.resource ||
        p.module ||
        (parts.length > 1 ? parts[1] : "general")
      ).toLowerCase()
      const permName = (p.name || "").toLowerCase()

      return (
        permName.includes(searchLower) ||
        permResource.includes(searchLower) ||
        permAction.includes(searchLower)
      )
    })
  }, [allPermissions, search])

  const groupedPermissions = useMemo(() => {
    return filteredPermissions.reduce(
      (acc, perm) => {
        const parts = perm.name?.includes(":") ? perm.name.split(":") : []
        const resourceKey =
          perm.resource ||
          perm.module ||
          (parts.length > 1 ? parts[1] : "general")
        if (!acc[resourceKey]) acc[resourceKey] = []
        acc[resourceKey].push(perm)
        return acc
      },
      {} as Record<string, typeof allPermissions>
    )
  }, [filteredPermissions])

  const totalAssignedCount = useMemo(() => {
    let count = 0
    permissionStates.forEach((val) => {
      if (val) count++
    })
    return count
  }, [permissionStates])

  const isDirty = useMemo(() => {
    if (!data?.data?.permissions) return false
    return data.data.permissions.some((p) => {
      const originalStatus = Boolean(p.status ?? p.is_assigned ?? false)
      return originalStatus !== !!permissionStates.get(p.id)
    })
  }, [data?.data?.permissions, permissionStates])

  const isSaving = updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[88vh] max-h-[90vh] w-[95vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-250 lg:max-w-275">
        <DialogHeader className="gap-1.5 px-6 pt-6">
          <div className="flex items-center gap-2">
            <DialogTitle className="text-lg font-bold">
              Configure Role Permissions
            </DialogTitle>
            <Badge variant="warning" className="text-[10px] font-semibold">
              {roleName}
            </Badge>
          </div>
          <DialogDescription className="text-xs">
            Select the operations this role is authorized to perform across
            various system modules.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-3 border-b border-border px-6 py-3 sm:flex-row">
          <SearchInput
            placeholder="Search permissions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
            disabled={isLoading}
            containerClassName="flex-1 w-full"
            sizeVariant="default"
          />

          <div className="flex w-full gap-2 sm:w-auto">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSelectAll(true)}
              className="h-9.5! flex-1 text-[10px] font-semibold sm:flex-initial"
              disabled={isLoading || allPermissions.length === 0}
            >
              <CheckSquare className="mr-1.5 size-3.5" /> Select All
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleSelectAll(false)}
              className="h-9.5! flex-1 text-[10px] font-semibold text-muted-foreground hover:text-foreground sm:flex-initial"
              disabled={isLoading || allPermissions.length === 0}
            >
              <Square className="mr-1.5 size-3.5" /> Clear All
            </Button>
          </div>
        </div>

        <div className="min-h-0 flex-1 py-3">
          {isLoading ? (
            <div className="flex h-full w-full items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="size-6 animate-spin text-primary" />
                <p className="text-[11px] font-medium text-muted-foreground">
                  Loading system permissions...
                </p>
              </div>
            </div>
          ) : isError ? (
            <div className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-destructive/10 bg-destructive/5 p-6 text-center">
              <ShieldAlert className="mb-2 size-8 text-destructive" />
              <p className="text-xs font-semibold text-destructive">
                Failed to load permissions
              </p>
              <p className="mt-1 mb-3 text-[10px] text-muted-foreground">
                Make sure the API server is online.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => refetch()}
                className="h-8 text-[10px]"
              >
                Retry Loading
              </Button>
            </div>
          ) : Object.keys(groupedPermissions).length === 0 ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-center text-muted-foreground">
              <Shield className="size-8 opacity-30" />
              <p className="text-xs font-medium">
                No permissions found matching search.
              </p>
              <p className="text-[10px]">
                Try searching with a different keyword.
              </p>
            </div>
          ) : (
            <ScrollArea className="h-full">
              <div className="flex flex-col gap-4 px-6">
                {Object.entries(groupedPermissions).map(
                  ([resourceName, perms]) => {
                    const allActive = perms.every((p) =>
                      permissionStates.get(p.id)
                    )
                    const countActive = perms.filter((p) =>
                      permissionStates.get(p.id)
                    ).length

                    return (
                      <div
                        key={resourceName}
                        className="overflow-hidden rounded-xl border border-border bg-card shadow-xs"
                      >
                        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold tracking-wider text-foreground uppercase">
                              {resourceName} Module
                            </span>
                            <Badge
                              variant="secondary"
                              className="px-1.5 py-0 text-[9px] font-semibold"
                            >
                              {countActive}/{perms.length} Enabled
                            </Badge>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <Label
                              htmlFor={`toggle-module-${resourceName}`}
                              className="cursor-pointer text-[10px] font-medium text-muted-foreground"
                            >
                              Toggle Group
                            </Label>
                            <Switch
                              id={`toggle-module-${resourceName}`}
                              checked={allActive}
                              onCheckedChange={(checked) =>
                                handleToggleGroup(perms, checked)
                              }
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-2 lg:grid-cols-3">
                          {perms.map((p) => {
                            const isAssigned = !!permissionStates.get(p.id)
                            return (
                              <div
                                key={p.id}
                                onClick={() => handleToggle(p.id)}
                                className={cn(
                                  "flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-all select-none",
                                  isAssigned
                                    ? "border-primary/30 bg-primary/5 shadow-2xs"
                                    : "border-border/60 hover:bg-muted/40"
                                )}
                              >
                                <div className="flex min-w-0 flex-col gap-0.5 pr-2">
                                  <Label
                                    htmlFor={`perm-${p.id}`}
                                    className="cursor-pointer truncate text-xs font-semibold text-foreground capitalize"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {p.action ||
                                      (p.name?.includes(":")
                                        ? p.name.split(":")[0]
                                        : p.name)}
                                  </Label>
                                  <span className="truncate font-mono text-[10px] text-muted-foreground">
                                    {p.name}
                                  </span>
                                </div>
                                <Switch
                                  id={`perm-${p.id}`}
                                  checked={isAssigned}
                                  onCheckedChange={() => handleToggle(p.id)}
                                  onClick={(e) => e.stopPropagation()}
                                  className="shrink-0"
                                />
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    )
                  }
                )}
              </div>
            </ScrollArea>
          )}
        </div>

        <DialogFooter className="flex items-center justify-between gap-3 border-t border-border px-6 py-3">
          <div className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">
              {totalAssignedCount}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">
              {allPermissions.length}
            </span>{" "}
            permissions enabled
            {isDirty && (
              <Badge
                variant="secondary"
                className="ml-2 animate-pulse border border-amber-500/20 bg-amber-500/10 px-1.5 py-0 text-[9px] font-semibold text-amber-600 dark:text-amber-400"
              >
                Unsaved changes
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSaving || isLoading}
              className="h-9 text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={
                isSaving || isLoading || allPermissions.length === 0 || !isDirty
              }
              className="h-9 text-xs"
            >
              {isSaving && <Loader2 className="mr-2 size-3.5 animate-spin" />}
              Save Permissions
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

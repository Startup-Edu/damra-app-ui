import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query"
import { superAdminUserService } from "../_services/users.service"
import type {
  CreateUserDTO,
  ListUsersParams,
  UpdateUserDTO,
} from "../_types/users.types"
import { toast } from "sonner"

export function useUsersQuery(params: ListUsersParams) {
  return useQuery({
    queryKey: ["users", params],
    queryFn: () => superAdminUserService.listUsers(params),
    placeholderData: keepPreviousData,
  })
}

export function useCreateUserMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateUserDTO) => superAdminUserService.createUser(data),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("User created successfully")
        queryClient.invalidateQueries({ queryKey: ["users"] })
      }
    },
    onError: (error: Error | { message?: string }) => {
      toast.error(error?.message || "Failed to create user")
    },
  })
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserDTO }) =>
      superAdminUserService.updateUser(id, data),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("User updated successfully")
        queryClient.invalidateQueries({ queryKey: ["users"] })
      }
    },
    onError: (error: Error | { message?: string }) => {
      toast.error(error?.message || "Failed to update user")
    },
  })
}

export function useDeleteUserMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => superAdminUserService.deleteUser(id),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("User deleted successfully")
        queryClient.invalidateQueries({ queryKey: ["users"] })
      }
    },
    onError: (error: Error | { message?: string }) => {
      toast.error(error?.message || "Failed to delete user")
    },
  })
}

export function useRolesDropdownQuery(enabled = false) {
  return useQuery({
    queryKey: ["roles-dropdown"],
    queryFn: () => superAdminUserService.listRolesDropdown(),
    enabled,
  })
}

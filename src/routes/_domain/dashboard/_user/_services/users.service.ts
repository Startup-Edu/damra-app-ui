import { apiClient } from "@/api/client"
import { toParams } from "@/api/types"
import type {
  ListUsersParams,
  ListUsersResponse,
  CreateUserDTO,
  UpdateUserDTO,
  UserItem,
} from "../_types/users.types"

export const superAdminUserService = {
  listUsers: async (params: ListUsersParams) => {
    return apiClient.get<ListUsersResponse>("/admin/users", {
      params: toParams({ ...params }),
    })
  },

  getUser: async (id: string) => {
    return apiClient.get<{ success: boolean; data: UserItem }>(
      `/admin/users/${id}`
    )
  },

  createUser: async (data: CreateUserDTO) => {
    return apiClient.post<{ success: boolean; message: string }>(
      "/admin/users",
      data
    )
  },

  updateUser: async (id: string, data: UpdateUserDTO) => {
    return apiClient.patch<{ success: boolean; message: string }>(
      `/admin/users/${id}`,
      data
    )
  },

  deleteUser: async (id: string) => {
    return apiClient.delete<{ success: boolean; message: string }>(
      `/admin/users/${id}`
    )
  },

  listRolesDropdown: async () => {
    return apiClient.get<{
      success: boolean
      data: { id: string; name: string }[]
    }>("/admin/roles/dropdownList", { params: { limit: "100" } })
  },
}
export const superAdminUsersService = superAdminUserService

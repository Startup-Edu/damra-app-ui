export interface UserRoleItem {
  id: string
  name: string
  description: string | null
}

export interface UserItem {
  id: string
  name: string
  email: string
  is_active: boolean
  default_data: boolean
  created_at: string
  updated_at: string
  is_deleted: boolean
  roles: UserRoleItem[]
}

export interface ListUsersParams {
  page: number
  limit: number
  search?: string
  roleId?: string
  isActive?: boolean
}

export interface ListUsersResponse {
  success: boolean
  status_code: number
  message: string
  message_kh: string
  data: UserItem[]
  page_number: number
  page_size: number
  total_elements: number
  total_pages: number
  first: boolean
  last: boolean
  empty: boolean
}

/**
 * Payloads for POST/PATCH /admin/users.
 *
 * The web API takes a single `roleId` (see `createUserSchema` / `updateSchema`),
 * NOT a `roleIds` array. `password` is required on create; `email` is required
 * on both create and update.
 */
export interface CreateUserDTO {
  name: string
  email: string
  password: string
  roleId: string
  isActive?: boolean
}

export interface UpdateUserDTO {
  name?: string
  email: string
  password?: string
  roleId: string
  isActive?: boolean
  resetPassword?: boolean
}

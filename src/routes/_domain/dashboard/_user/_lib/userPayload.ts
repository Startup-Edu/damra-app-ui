import type { CreateUserDTO, UpdateUserDTO } from '../_types/users.types'

export interface UserFormValues {
  email: string
  name: string
  roleId: string
  isActive: boolean
}

/**
 * Payload builders for /admin/users. The API expects a single `roleId`, not a
 * `roleIds` array — sending an array leaves `roleId` undefined and Zod rejects
 * the request with "Invalid input: expected string, received undefined".
 */
export function buildCreateUserPayload(
  values: UserFormValues & { password: string },
): CreateUserDTO {
  return {
    email: values.email.trim(),
    name: values.name.trim(),
    password: values.password,
    roleId: values.roleId,
    isActive: values.isActive,
  }
}

export function buildUpdateUserPayload(values: UserFormValues): UpdateUserDTO {
  return {
    email: values.email.trim(),
    name: values.name.trim(),
    roleId: values.roleId,
    isActive: values.isActive,
  }
}

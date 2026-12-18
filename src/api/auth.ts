import { apiClient, ApiError } from "./client"

export interface User {
  id: string
  email: string
  name: string
  role: string
  permissions: string[]
  /** Teacher's school; null for staff. */
  school_id?: string | null
}

export interface AuthResponse<T = unknown> {
  success: boolean
  status_code: number
  message: string
  message_kh: string
  data: T
}

export interface RegisterPayload {
  name: string
  email: string
  password: string
  confirmed_password: string
  school_id: string
}

export interface ResetPasswordPayload {
  email: string
  token: string
  new_password: string
  confirm_password: string
}

/** Login refusal codes the API puts in `error[0].code`. */
export type LoginErrorCode =
  | "INVALID_CREDENTIALS"
  | "USER_INACTIVE"
  | "ROLE_INACTIVE"
  | "EMAIL_NOT_VERIFIED"
  | "APPROVAL_PENDING"
  | "APPROVAL_REJECTED"
  | "ROLE_NOT_ALLOWED"

/** Machine-readable code of an API error (`error[0].code`), if any. */
export function apiErrorCode(err: unknown): string | undefined {
  if (!(err instanceof ApiError)) return undefined
  const body = err.data as { error?: Array<{ code?: unknown }> } | null
  const code = Array.isArray(body?.error) ? body.error[0]?.code : undefined
  return typeof code === "string" ? code : undefined
}

export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    apiClient.post<AuthResponse<User>>("/auth/login", credentials),

  logout: () => apiClient.post<AuthResponse<void>>("/auth/logout"),

  loadUser: () => apiClient.get<AuthResponse<User>>("/auth/load-user"),

  register: (payload: RegisterPayload) =>
    apiClient.post<AuthResponse<{ approval_status: "PENDING" }>>(
      "/auth/register",
      payload
    ),

  resendVerification: (email: string) =>
    apiClient.post<AuthResponse<void>>("/auth/resend-verification", { email }),

  forgotPassword: (email: string) =>
    apiClient.post<AuthResponse<void>>("/auth/forgot-password", { email }),

  resetPassword: (payload: ResetPasswordPayload) =>
    apiClient.post<AuthResponse<void>>("/auth/reset-password", payload),
}

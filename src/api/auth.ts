import { apiClient } from './client'

export interface User {
  id: string
  email: string
  name: string
  role: string
  permissions: string[]
}

export interface AuthResponse<T = unknown> {
  success: boolean
  status_code: number
  message: string
  message_kh: string
  data: T
}

export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    apiClient.post<AuthResponse<User>>('/auth/login', credentials),

  logout: () =>
    apiClient.post<AuthResponse<void>>('/auth/logout'),

  loadUser: () =>
    apiClient.get<AuthResponse<User>>('/auth/load-user'),

}

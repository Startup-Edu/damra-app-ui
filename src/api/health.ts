import { apiClient } from './client'

export interface HealthResponse {
  status: string
}

export const healthApi = {
  checkHealth: () => apiClient.get<HealthResponse>('/health'),
}

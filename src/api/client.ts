const BASE_URL = (import.meta.env.VITE_API_BASE_URL as string) || '/api'

interface RequestOptions extends RequestInit {
  params?: Record<string, string>
}

/** Error thrown for any failed API call. `data` holds the parsed error body (if any). */
export class ApiError extends Error {
  status: number
  data: unknown

  constructor(message: string, status: number, data: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

// Auth endpoints that must never trigger the refresh-and-retry logic.
const NO_REFRESH_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout', '/auth/register']

let onUnauthorized: (() => void) | null = null

/** Called once when the session cannot be refreshed (e.g. clear auth state). */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

function buildUrl(path: string, params?: Record<string, string>) {
  let url = `${BASE_URL}${path}`
  if (params) url += `?${new URLSearchParams(params).toString()}`
  return url
}

/** Parse a response body without assuming it is JSON (204, HTML error pages, plain text). */
async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null
  const text = await response.text()
  if (!text) return null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      return JSON.parse(text)
    } catch {
      return { message: text }
    }
  }
  return { message: text }
}

type Issue = { message?: string }
type ErrorBody = {
  message?: unknown
  details?: Issue[]
  error?: Issue[] | { body?: Issue[]; query?: Issue[]; details?: Issue[] }
} | null

function errorMessage(raw: unknown, status: number): string {
  const data = (raw && typeof raw === 'object' ? raw : null) as ErrorBody
  const nested = data?.error && !Array.isArray(data.error) ? data.error : undefined
  const fromBody =
    (Array.isArray(data?.error) && data.error[0]?.message) ||
    nested?.body?.[0]?.message ||
    nested?.query?.[0]?.message ||
    nested?.details?.[0]?.message ||
    data?.details?.[0]?.message ||
    (typeof data?.message === 'string' && !data.message.trimStart().startsWith('<') ? data.message : '')
  if (fromBody) return fromBody
  if (status === 502 || status === 503 || status === 504) return 'The server is unavailable. Please try again shortly.'
  if (status >= 500) return 'Something went wrong on the server. Please try again.'
  return `Request failed with status ${status}`
}

// One shared refresh call, so parallel 401s trigger a single /auth/refresh.
let refreshInFlight: Promise<boolean> | null = null

function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(buildUrl('/auth/refresh'), { method: 'POST', credentials: 'include' })
      .then((r) => r.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null
      })
  }
  return refreshInFlight
}

async function send(path: string, init: RequestInit, params?: Record<string, string>): Promise<Response> {
  try {
    return await fetch(buildUrl(path, params), { credentials: 'include', ...init })
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0, null)
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, body, ...rest } = options
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData

  const init: RequestInit = {
    ...rest,
    body,
    // Let the browser set the multipart boundary for FormData.
    headers: isForm ? { ...headers } : { 'Content-Type': 'application/json', ...headers },
  }

  let response = await send(path, init, params)

  if (response.status === 401 && !NO_REFRESH_PATHS.some((p) => path.startsWith(p))) {
    if (await refreshSession()) {
      response = await send(path, init, params)
    }
    if (response.status === 401) onUnauthorized?.()
  }

  const data = await parseBody(response)
  if (!response.ok) {
    throw new ApiError(errorMessage(data, response.status), response.status, data)
  }
  return data as T
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'DELETE' }),
  upload: <T>(path: string, formData: FormData, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body: formData }),
}

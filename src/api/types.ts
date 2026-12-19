/** Envelope of every dashboard API response (snake_case on the wire). */
export interface ApiEnvelope<T> {
  success: boolean
  code: number
  message: string
  message_kh: string
  data: T
}

/** `ApiResponseHandler.paginated` shape. */
export interface Paginated<T> extends ApiEnvelope<T[]> {
  page_number: number
  page_size: number
  total_elements: number
  total_pages: number
  first: boolean
  last: boolean
  empty: boolean
}

/** Query-string params for apiClient (`undefined`/empty values are dropped). */
export function toParams(
  input: Record<string, string | number | boolean | null | undefined>
): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined || v === null || v === "") continue
    out[k] = String(v)
  }
  return out
}

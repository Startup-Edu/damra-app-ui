export interface SchoolItem {
  id: string
  name_en: string
  name_kh: string
  province: string | null
  address: string | null
  contact_number: string | null
  email: string | null
  website: string | null
  logo_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

/** Picker shape from GET /auth/schools (no contact details). */
export interface SchoolOption {
  id: string
  name_en: string
  name_kh: string
  province: string | null
  logo_url: string | null
}

export interface SchoolListParams {
  page: number
  limit: number
  search?: string
  province?: string
  isActive?: boolean
}

/** Request body (camelCase is normalized by the API like snake_case). */
export interface SchoolPayload {
  nameEn: string
  nameKh: string
  province: string | null
  address: string | null
  contactNumber: string | null
  email: string | null
  website: string | null
  logoUrl: string | null
  isActive: boolean
}

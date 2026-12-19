export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED"

export interface TeacherApplication {
  id: string
  name: string
  email: string
  email_verified: boolean
  approval_status: ApprovalStatus
  approved_at: string | null
  approved_by: string | null
  rejection_reason: string | null
  is_active: boolean
  school: {
    id: string
    name_en: string
    name_kh: string
    province: string | null
  } | null
  created_at: string
}

export interface TeacherApplicationStats {
  pending: number
  pending_unverified: number
  approved: number
  rejected: number
  total: number
}

export interface TeacherApplicationListParams {
  page: number
  limit: number
  status?: ApprovalStatus
  search?: string
  schoolId?: string
}

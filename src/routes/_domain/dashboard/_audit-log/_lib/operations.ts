import type { StatusMap } from "@/components/ui/shared"

/** Every `AuditOperation` the API writes; an unknown one shows its own name. */
export const OPERATIONS: StatusMap<string> = {
  INSERT: { label: "Added", variant: "success" },
  UPDATE: { label: "Edited", variant: "info" },
  DELETE: { label: "Deleted", variant: "destructive" },
  SOFT_DELETE: { label: "Soft deleted", variant: "destructive" },
  LOGIN: { label: "Signed in", variant: "neutral" },
  LOGOUT: { label: "Signed out", variant: "neutral" },
  REGISTER: { label: "Registered", variant: "success" },
  VERIFY_EMAIL: { label: "Email verified", variant: "success" },
  RESET_PASSWORD: { label: "Password reset", variant: "info" },
  APPROVE_TEACHER: { label: "Teacher approved", variant: "success" },
  REJECT_TEACHER: { label: "Teacher rejected", variant: "destructive" },
  PUBLISH_RESULTS: { label: "Results published", variant: "success" },
  UNPUBLISH_RESULTS: { label: "Results unpublished", variant: "neutral" },
  CANCEL_BATTLE: { label: "Battle cancelled", variant: "destructive" },
  CANCEL_CONTEST: { label: "Contest cancelled", variant: "destructive" },
  SETTLE_CONTEST: { label: "Contest settled", variant: "success" },
  WALLET_ADJUSTMENT: { label: "Wallet adjusted", variant: "info" },
  OTHER: { label: "Other", variant: "neutral" },
}

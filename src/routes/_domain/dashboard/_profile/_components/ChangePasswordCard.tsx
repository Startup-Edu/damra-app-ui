import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useChangePasswordMutation } from "../_hooks/useProfile"
import {
  Loader2,
  KeyRound,
  Lock,
  ShieldAlert,
  CheckCircle2,
  XCircle,
} from "lucide-react"

export function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState("")
  const [password, setPassword] = useState("")
  const [confirmedPassword, setConfirmedPassword] = useState("")
  const [validationError, setValidationError] = useState("")

  const passwordMutation = useChangePasswordMutation()

  const checklist = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  }

  const isPasswordValid = Object.values(checklist).every(Boolean)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    if (!currentPassword || !password || !confirmedPassword) {
      setValidationError("All fields are required.")
      return
    }

    if (!isPasswordValid) {
      setValidationError("Password does not meet the complexity requirements.")
      return
    }

    if (password !== confirmedPassword) {
      setValidationError("Passwords do not match.")
      return
    }

    passwordMutation.mutate(
      {
        current_password: currentPassword,
        password,
        confirmed_password: confirmedPassword,
      },
      {
        onSuccess: (res) => {
          if (res.success) {
            setCurrentPassword("")
            setPassword("")
            setConfirmedPassword("")
            setValidationError("")
          }
        },
      }
    )
  }

  const isPending = passwordMutation.isPending

  return (
    <Card className="overflow-hidden transition-all duration-300">
      <CardHeader className="px-6 pt-6 pb-4">
        <CardTitle className="flex items-center gap-2 text-base font-bold">
          <KeyRound className="size-4 text-primary" /> Update Password
        </CardTitle>
        <CardDescription className="text-xs font-medium text-muted-foreground">
          Secure your administrative account by changing your login credentials.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="current-password"
              className="text-xs leading-none font-semibold text-foreground"
            >
              Current Password
            </Label>
            <div className="group relative">
              <Lock className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground transition-colors duration-160 group-focus-within:text-primary" />
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                disabled={isPending}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="new-password"
              className="text-xs leading-none font-semibold text-foreground"
            >
              New Password
            </Label>
            <div className="group relative">
              <Lock className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground transition-colors duration-160 group-focus-within:text-primary" />
              <Input
                id="new-password"
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isPending}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="confirm-password"
              className="text-xs leading-none font-semibold text-foreground"
            >
              Confirm New Password
            </Label>
            <div className="group relative">
              <Lock className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground transition-colors duration-160 group-focus-within:text-primary" />
              <Input
                id="confirm-password"
                type="password"
                placeholder="Retype new password"
                value={confirmedPassword}
                onChange={(e) => setConfirmedPassword(e.target.value)}
                required
                disabled={isPending}
                className="pl-9"
              />
            </div>
          </div>

          {password && (
            <div className="space-y-1.5 rounded-lg border border-border bg-muted/20 p-3">
              <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                Complexity Checklist
              </span>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <ChecklistItem
                  label="8+ Characters"
                  checked={checklist.length}
                />
                <ChecklistItem
                  label="Uppercase Letter"
                  checked={checklist.uppercase}
                />
                <ChecklistItem
                  label="Lowercase Letter"
                  checked={checklist.lowercase}
                />
                <ChecklistItem label="Number" checked={checklist.number} />
                <ChecklistItem
                  label="Special Character"
                  checked={checklist.special}
                  className="col-span-2"
                />
              </div>
            </div>
          )}

          {validationError && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-2.5 text-destructive">
              <ShieldAlert className="mt-0.5 size-4 shrink-0" />
              <p className="text-[11px] leading-normal font-medium">
                {validationError}
              </p>
            </div>
          )}

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={
                isPending ||
                !currentPassword ||
                !password ||
                !confirmedPassword ||
                !isPasswordValid ||
                password !== confirmedPassword
              }
              className="group relative overflow-hidden"
            >
              <div className="absolute inset-0 h-full w-full -translate-x-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 group-hover:animate-[shimmer_1.5s_infinite]"></div>

              <span className="relative flex items-center justify-center gap-1.5">
                {isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <KeyRound className="size-3.5" />
                    Save Password
                  </>
                )}
              </span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

interface ChecklistItemProps {
  label: string
  checked: boolean
  className?: string
}

function ChecklistItem({ label, checked, className }: ChecklistItemProps) {
  return (
    <div className={`flex items-center gap-1.5 text-[10px] ${className || ""}`}>
      {checked ? (
        <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" />
      ) : (
        <XCircle className="size-3.5 shrink-0 text-muted-foreground/40" />
      )}
      <span
        className={
          checked ? "font-medium text-foreground" : "text-muted-foreground"
        }
      >
        {label}
      </span>
    </div>
  )
}

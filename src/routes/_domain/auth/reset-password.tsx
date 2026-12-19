import { createFileRoute, Link } from "@tanstack/react-router"
import { useMutation } from "@tanstack/react-query"
import { CheckCircle2, Link2Off } from "lucide-react"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AuthNotice, AuthShell } from "@/components/auth/AuthShell"
import { PasswordField } from "@/components/auth/PasswordField"
import { PasswordChecklist } from "@/components/auth/PasswordChecklist"
import { isStrongPassword } from "@/lib/password"
import { authApi } from "@/api/auth"
import { useFormDraft } from "@/hooks/use-form-draft"

type ResetSearch = { token?: string; email?: string }

export const Route = createFileRoute("/_domain/auth/reset-password")({
  // The reset email links here with ?token=…&email=…
  validateSearch: (search: Record<string, unknown>): ResetSearch => ({
    token: typeof search.token === "string" ? search.token : undefined,
    email: typeof search.email === "string" ? search.email : undefined,
  }),
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const { token, email } = Route.useSearch()
  const { draft, errors, serverError, set, check, onError } = useFormDraft(
    true,
    null,
    { newPassword: "", confirmPassword: "" },
    (d) => ({
      newPassword: isStrongPassword(d.newPassword)
        ? undefined
        : "Your password does not meet the requirements below.",
      confirmPassword:
        d.newPassword === d.confirmPassword
          ? undefined
          : "Passwords do not match.",
    })
  )
  const reset = useMutation({ mutationFn: authApi.resetPassword, onError })

  if (!token || !email) {
    return (
      <AuthShell eyebrow="Password recovery" title="Invalid reset link">
        <AuthNotice
          icon={Link2Off}
          tone="danger"
          title="This link is incomplete"
        >
          <p>Open the link from your email again, or request a new one.</p>
          <Button asChild variant="secondary">
            <Link to="/auth/forget-password">Request a new link</Link>
          </Button>
        </AuthNotice>
      </AuthShell>
    )
  }

  if (reset.isSuccess) {
    return (
      <AuthShell
        eyebrow="Password recovery"
        title="Password updated"
        back={false}
      >
        <AuthNotice
          icon={CheckCircle2}
          title="You can sign in with your new password"
        >
          <p>For your security, any other signed-in session was ended.</p>
          <Button asChild>
            <Link to="/auth/login">Go to sign in</Link>
          </Button>
        </AuthNotice>
      </AuthShell>
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!check()) return
    reset.mutate({
      email,
      token,
      new_password: draft.newPassword,
      confirm_password: draft.confirmPassword,
    })
  }

  const busy = reset.isPending
  const expired = /invalid or expired/i.test(serverError)

  return (
    <AuthShell
      eyebrow="Password recovery"
      title="Choose a new password"
      description={
        <>
          For <span className="font-medium text-foreground">{email}</span>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <PasswordField
          id="new-password"
          label="New password"
          autoComplete="new-password"
          value={draft.newPassword}
          onChange={(e) => set({ newPassword: e.target.value })}
          error={errors.newPassword}
          disabled={busy}
        />
        <PasswordChecklist password={draft.newPassword} />
        <PasswordField
          id="confirm-password"
          label="Confirm new password"
          autoComplete="new-password"
          value={draft.confirmPassword}
          onChange={(e) => set({ confirmPassword: e.target.value })}
          error={errors.confirmPassword}
          disabled={busy}
        />

        {serverError && (
          <Alert variant="destructive">
            {serverError}
            {expired && (
              <>
                {" "}
                <Link
                  to="/auth/forget-password"
                  className="font-medium underline underline-offset-2"
                >
                  Request a new link
                </Link>
                .
              </>
            )}
          </Alert>
        )}

        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Update password
        </Button>
      </form>
    </AuthShell>
  )
}

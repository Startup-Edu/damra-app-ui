import { createFileRoute, Link } from "@tanstack/react-router"
import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { CheckCircle2, Link2Off } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { AuthNotice, AuthShell } from "@/components/auth/AuthShell"
import { AuthAlert } from "@/components/auth/AuthAlert"
import { PasswordField } from "@/components/auth/AuthField"
import { PasswordChecklist } from "@/components/auth/PasswordChecklist"
import { isStrongPassword } from "@/lib/password"
import { authApi } from "@/api/auth"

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
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const reset = useMutation({
    mutationFn: authApi.resetPassword,
    onError: (err: Error) => setError(err.message),
  })

  if (!token || !email) {
    return (
      <AuthShell eyebrow="Password recovery" title="Invalid reset link">
        <AuthNotice
          icon={Link2Off}
          tone="danger"
          title="This link is incomplete"
        >
          <p>Open the link from your email again, or request a new one.</p>
          <Button asChild variant="outline" size="sm" className="w-full">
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
          <Button asChild size="sm" className="w-full">
            <Link to="/auth/login">Go to sign in</Link>
          </Button>
        </AuthNotice>
      </AuthShell>
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!isStrongPassword(password))
      return setError("Your password does not meet the requirements below.")
    if (password !== confirm) return setError("Passwords do not match.")
    reset.mutate({
      email,
      token,
      new_password: password,
      confirm_password: confirm,
    })
  }

  const busy = reset.isPending
  const expired = /invalid or expired/i.test(error)

  return (
    <AuthShell
      eyebrow="Password recovery"
      title="Choose a new password"
      description={
        <>
          For <span className="font-semibold text-foreground">{email}</span>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <PasswordField
          id="new-password"
          label="New password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={busy}
        />
        <PasswordField
          id="confirm-password"
          label="Confirm new password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          disabled={busy}
        />
        <PasswordChecklist password={password} />

        {error && (
          <AuthAlert>
            {error}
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
          </AuthAlert>
        )}

        <Button
          type="submit"
          className="h-11 w-full text-sm font-semibold"
          disabled={busy}
        >
          {busy && <Spinner className="mr-2" />}
          Update password
        </Button>
      </form>
    </AuthShell>
  )
}

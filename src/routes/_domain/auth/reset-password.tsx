import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, KeyRound, Link2Off, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthNotice, AuthShell } from '@/components/auth/AuthShell'
import { PasswordChecklist } from '@/components/auth/PasswordChecklist'
import { isStrongPassword } from '@/lib/password'
import { authApi } from '@/api/auth'

type ResetSearch = { token?: string; email?: string }

export const Route = createFileRoute('/_domain/auth/reset-password')({
  // The reset email links here with ?token=…&email=…
  validateSearch: (search: Record<string, unknown>): ResetSearch => ({
    token: typeof search.token === 'string' ? search.token : undefined,
    email: typeof search.email === 'string' ? search.email : undefined,
  }),
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const { token, email } = Route.useSearch()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const reset = useMutation({
    mutationFn: authApi.resetPassword,
    onError: (err: Error) => setError(err.message),
  })

  if (!token || !email) {
    return (
      <AuthShell icon={Link2Off} title="Invalid reset link">
        <AuthNotice icon={Link2Off} tone="danger" title="This link is incomplete">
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
      <AuthShell icon={CheckCircle2} title="Password updated" backToLogin={false}>
        <AuthNotice icon={CheckCircle2} title="You can sign in with your new password">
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
    setError('')
    if (!isStrongPassword(password)) return setError('Your password does not meet the requirements below.')
    if (password !== confirm) return setError('Passwords do not match.')
    reset.mutate({ email, token, new_password: password, confirm_password: confirm })
  }

  const busy = reset.isPending
  const expired = /invalid or expired/i.test(error)

  return (
    <AuthShell
      icon={KeyRound}
      title="Choose a new password"
      description={
        <>
          For <span className="font-semibold text-foreground">{email}</span>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={busy}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm-password">Confirm new password</Label>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={busy}
            className="h-11"
          />
        </div>
        <PasswordChecklist password={password} />

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div className="text-xs font-medium">
              {error}
              {expired && (
                <>
                  {' '}
                  <Link to="/auth/forget-password" className="underline">
                    Request a new link
                  </Link>
                  .
                </>
              )}
            </div>
          </div>
        )}

        <Button type="submit" className="h-11 w-full text-base font-semibold" disabled={busy}>
          {busy && <Loader2 className="mr-2 size-4 animate-spin" />}
          Update password
        </Button>
      </form>
    </AuthShell>
  )
}

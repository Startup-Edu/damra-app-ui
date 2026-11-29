import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { AlertTriangle, GraduationCap, Loader2, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthNotice, AuthShell } from '@/components/auth/AuthShell'
import { PasswordChecklist } from '@/components/auth/PasswordChecklist'
import { isStrongPassword } from '@/lib/password'
import { authApi } from '@/api/auth'
import { redirectIfAuthenticated } from '@/lib/route-guards'
import { SchoolSelect } from '../dashboard/_school/_components/SchoolSelect'

export const Route = createFileRoute('/_domain/auth/register')({
  beforeLoad: redirectIfAuthenticated,
  component: RegisterPage,
})

function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [schoolId, setSchoolId] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null)

  const register = useMutation({
    mutationFn: authApi.register,
    onSuccess: () => setRegisteredEmail(email.trim()),
    onError: (err: Error) => setError(err.message),
  })
  const resend = useMutation({
    mutationFn: (to: string) => authApi.resendVerification(to),
    onSuccess: () => toast.success('If the account still needs verification, a new link is on its way.'),
    onError: (err: Error) => toast.error(err.message),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!name.trim() || !email.trim() || !schoolId) return setError('Please fill in your name, email and school.')
    if (!isStrongPassword(password)) return setError('Your password does not meet the requirements below.')
    if (password !== confirm) return setError('Passwords do not match.')
    register.mutate({
      name: name.trim(),
      email: email.trim(),
      password,
      confirmed_password: confirm,
      school_id: schoolId,
    })
  }

  if (registeredEmail) {
    return (
      <AuthShell icon={MailCheck} title="Check your email">
        <AuthNotice icon={MailCheck} title="Almost there">
          <p>
            We sent a verification link to <span className="font-semibold text-foreground">{registeredEmail}</span>. It is
            valid for 24 hours.
          </p>
          <p>After you verify, an administrator reviews your account. We'll email you when you can sign in.</p>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            disabled={resend.isPending}
            onClick={() => resend.mutate(registeredEmail)}
          >
            {resend.isPending && <Loader2 className="mr-2 size-3.5 animate-spin" />}
            Resend verification email
          </Button>
        </AuthNotice>
      </AuthShell>
    )
  }

  const busy = register.isPending

  return (
    <AuthShell
      icon={GraduationCap}
      title="Create a teacher account"
      description="Teachers sign up with their school. An administrator approves new accounts before first sign-in."
      width="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="reg-name">Full name</Label>
          <Input id="reg-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} disabled={busy} className="h-11" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reg-email">Email</Label>
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="name@school.edu.kh"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={busy}
            className="h-11"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reg-school">School</Label>
          <SchoolSelect
            id="reg-school"
            value={schoolId}
            onChange={(id) => setSchoolId(id)}
            placeholder="Search for your school…"
            disabled={busy}
            triggerClassName="w-full h-11"
          />
          <p className="text-[11px] text-muted-foreground">Can't find your school? Contact the Damra team to have it added.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="reg-password">Password</Label>
            <Input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="reg-confirm">Confirm password</Label>
            <Input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              disabled={busy}
              className="h-11"
            />
          </div>
        </div>
        <PasswordChecklist password={password} />

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p className="text-xs font-medium">{error}</p>
          </div>
        )}

        <Button type="submit" className="h-11 w-full text-base font-semibold" disabled={busy}>
          {busy && <Loader2 className="mr-2 size-4 animate-spin" />}
          Create account
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/auth/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, KeyRound, Loader2, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthNotice, AuthShell } from '@/components/auth/AuthShell'
import { authApi } from '@/api/auth'

export const Route = createFileRoute('/_domain/auth/forget-password')({
  component: ForgotPasswordPage,
})

function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState<string | null>(null)
  const request = useMutation({
    mutationFn: (to: string) => authApi.forgotPassword(to),
    onSuccess: (_res, to) => setSentTo(to),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim()) request.mutate(email.trim())
  }

  return (
    <AuthShell
      icon={KeyRound}
      title="Reset your password"
      description="Enter your account email and we'll send you a link to choose a new password."
    >
      {sentTo ? (
        <AuthNotice icon={CheckCircle2} title="Check your inbox">
          <p>
            If an account exists for <span className="font-semibold text-foreground">{sentTo}</span>, a reset link is on
            its way. The link expires soon, so use it promptly.
          </p>
          <Button variant="outline" size="sm" className="w-full" onClick={() => setSentTo(null)}>
            Try another email
          </Button>
        </AuthNotice>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reset-email" className="ml-1 text-sm font-semibold">
              Email address
            </Label>
            <div className="group relative">
              <Mail className="absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
              <Input
                id="reset-email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={request.isPending}
                className="h-11 rounded-lg pr-4 pl-10.5"
              />
            </div>
          </div>
          {request.isError && (
            <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p className="text-xs font-medium">{request.error.message}</p>
            </div>
          )}
          <Button type="submit" className="h-11 w-full text-base font-semibold" disabled={request.isPending}>
            {request.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Send reset link
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

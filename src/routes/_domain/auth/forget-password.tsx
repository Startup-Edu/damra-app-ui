import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { CheckCircle2 } from "lucide-react"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { AuthNotice, AuthShell } from "@/components/auth/AuthShell"
import { authApi } from "@/api/auth"

export const Route = createFileRoute("/_domain/auth/forget-password")({
  component: ForgotPasswordPage,
})

function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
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
      eyebrow="Password recovery"
      title="Reset your password"
      description="Enter your account email and we'll send you a link to choose a new password."
    >
      {sentTo ? (
        <AuthNotice icon={CheckCircle2} title="Check your inbox">
          <p>
            If an account exists for{" "}
            <span className="font-medium text-foreground">{sentTo}</span>, a
            reset link is on its way. The link expires soon, so use it promptly.
          </p>
          <Button variant="secondary" onClick={() => setSentTo(null)}>
            Try another email
          </Button>
        </AuthNotice>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <Field label="Email address">
            <Input
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={request.isPending}
            />
          </Field>
          {request.isError && (
            <Alert variant="destructive">{request.error.message}</Alert>
          )}
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={request.isPending}
          >
            Send reset link
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

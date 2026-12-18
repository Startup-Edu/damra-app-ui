import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { CheckCircle2, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { AuthNotice, AuthShell } from "@/components/auth/AuthShell"
import { AuthAlert } from "@/components/auth/AuthAlert"
import { AuthField } from "@/components/auth/AuthField"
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
            <span className="font-semibold text-foreground">{sentTo}</span>, a
            reset link is on its way. The link expires soon, so use it promptly.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setSentTo(null)}
          >
            Try another email
          </Button>
        </AuthNotice>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <AuthField
            id="reset-email"
            label="Email address"
            icon={Mail}
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={request.isPending}
          />
          {request.isError && <AuthAlert>{request.error.message}</AuthAlert>}
          <Button
            type="submit"
            className="h-11 w-full text-sm font-semibold"
            disabled={request.isPending}
          >
            {request.isPending && <Spinner className="mr-2" />}
            Send reset link
          </Button>
        </form>
      )}
    </AuthShell>
  )
}

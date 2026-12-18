import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useAuthStore } from "@/store/useAuthStore"
import { apiErrorCode, authApi } from "@/api/auth"
import { redirectIfAuthenticated, safeRedirectPath } from "@/lib/route-guards"
import { getGreeting } from "@/lib/greeting"
import { AuthShell } from "@/components/auth/AuthShell"
import { AuthAlert } from "@/components/auth/AuthAlert"
import { AuthField, PasswordField } from "@/components/auth/AuthField"

/** Login refusals that mean "your account isn't ready", not "wrong password". */
const ACCOUNT_STATE = {
  EMAIL_NOT_VERIFIED: {
    title: "Verify your email first",
    body: "Open the verification link we emailed you. It is valid for 24 hours.",
  },
  APPROVAL_PENDING: {
    title: "Your account is awaiting approval",
    body: "An administrator is reviewing your teacher account. We will email you as soon as it is approved.",
  },
  APPROVAL_REJECTED: {
    title: "Your account was not approved",
    body: "",
  },
  ROLE_NOT_ALLOWED: {
    title: "This account cannot use the dashboard",
    body: "Student accounts sign in through the Damra mobile app.",
  },
} as const
type AccountStateCode = keyof typeof ACCOUNT_STATE

type LoginSearch = { verified?: boolean; redirect?: string }

export const Route = createFileRoute("/_domain/auth/login")({
  // The API redirects here after email verification with ?verified=true|false;
  // route guards add ?redirect=<path> so users return where they were.
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    const v = search.verified
    const redirect = safeRedirectPath(search.redirect)
    return {
      ...(v === true || v === "true" ? { verified: true } : {}),
      ...(v === false || v === "false" ? { verified: false } : {}),
      ...(redirect ? { redirect } : {}),
    }
  },
  beforeLoad: redirectIfAuthenticated,
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [greeting] = useState(() => getGreeting())

  const { verified, redirect } = Route.useSearch()

  // Show the outcome of the email-verification redirect once, then clean the URL.
  useEffect(() => {
    if (verified === undefined) return
    if (verified) {
      toast.success("Email verified", {
        description:
          "Your email address has been verified. You can now log in.",
      })
    } else {
      toast.error("Verification failed", {
        description: "This verification link is invalid or has expired.",
      })
    }
    navigate({
      to: "/auth/login",
      search: (prev) => ({ ...prev, verified: undefined }),
      replace: true,
    })
  }, [verified, navigate])

  const [blocked, setBlocked] = useState<{
    code: AccountStateCode
    message: string
  } | null>(null)
  const resend = useMutation({
    mutationFn: (to: string) => authApi.resendVerification(to),
    onSuccess: () =>
      toast.success(
        "If the account still needs verification, a new link is on its way."
      ),
    onError: (err: Error) => toast.error(err.message),
  })

  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      return authApi.login(credentials)
    },
    onSuccess: (data) => {
      toast.success(data.message_kh, {
        description: data.message,
      })

      setAuth(data.data)
      if (redirect) navigate({ href: redirect, replace: true })
      else navigate({ to: "/dashboard", replace: true })
    },
    onError: (error) => {
      const code = apiErrorCode(error)
      // Account-state refusals get an explanatory panel instead of a toast.
      if (code && code in ACCOUNT_STATE) {
        setBlocked({ code: code as AccountStateCode, message: error.message })
        return
      }
      toast.error("Authentication Failed", {
        description: error.message,
      })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setBlocked(null)
    loginMutation.mutate({ email, password })
  }

  return (
    <AuthShell
      eyebrow="Admin console"
      title={greeting}
      description="Sign in to manage your school's learning content, quizzes and accounts."
      back={false}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {blocked && (
          <AuthAlert
            tone="warning"
            title={ACCOUNT_STATE[blocked.code].title}
            action={
              blocked.code === "EMAIL_NOT_VERIFIED" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-8"
                  disabled={resend.isPending || !email.trim()}
                  onClick={() => resend.mutate(email.trim())}
                >
                  {resend.isPending && <Spinner className="mr-2 size-3.5" />}
                  Resend verification email
                </Button>
              ) : undefined
            }
          >
            {blocked.code === "APPROVAL_REJECTED"
              ? blocked.message
              : ACCOUNT_STATE[blocked.code].body}
          </AuthAlert>
        )}

        <AuthField
          id="email"
          label="Email address"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loginMutation.isPending}
        />

        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loginMutation.isPending}
          headerAction={
            <Link
              to="/auth/forget-password"
              className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
            >
              Forgot password?
            </Link>
          }
        />

        <Button
          type="submit"
          className="h-11 w-full text-sm font-semibold"
          disabled={loginMutation.isPending}
        >
          {loginMutation.isPending && <Spinner className="mr-2" />}
          {loginMutation.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <Link
          to="/auth/register"
          className="font-semibold text-primary transition-colors hover:text-primary/80 hover:underline"
        >
          Sign up
        </Link>
      </p>
    </AuthShell>
  )
}

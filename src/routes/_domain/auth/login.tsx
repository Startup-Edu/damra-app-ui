import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input' 
import { Loader2, Mail, Lock, Sun, Moon, ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { Label } from '@/components/ui/label'
import { apiErrorCode, authApi } from '@/api/auth'
import { useTheme } from '@/components/theme-provider'
import { redirectIfAuthenticated, safeRedirectPath } from '@/lib/route-guards'
import { getGreeting } from '@/lib/greeting'

/** Login refusals that mean "your account isn't ready", not "wrong password". */
const ACCOUNT_STATE = {
  EMAIL_NOT_VERIFIED: {
    title: 'Verify your email first',
    body: 'Open the verification link we emailed you. It is valid for 24 hours.',
  },
  APPROVAL_PENDING: {
    title: 'Your account is awaiting approval',
    body: 'An administrator is reviewing your teacher account. We will email you as soon as it is approved.',
  },
  APPROVAL_REJECTED: {
    title: 'Your account was not approved',
    body: '',
  },
  ROLE_NOT_ALLOWED: {
    title: 'This account cannot use the dashboard',
    body: 'Student accounts sign in through the Damra mobile app.',
  },
} as const
type AccountStateCode = keyof typeof ACCOUNT_STATE

type LoginSearch = { verified?: boolean; redirect?: string }

export const Route = createFileRoute('/_domain/auth/login')({
  // The API redirects here after email verification with ?verified=true|false;
  // route guards add ?redirect=<path> so users return where they were.
  validateSearch: (search: Record<string, unknown>): LoginSearch => {
    const v = search.verified
    const redirect = safeRedirectPath(search.redirect)
    return {
      ...(v === true || v === 'true' ? { verified: true } : {}),
      ...(v === false || v === 'false' ? { verified: false } : {}),
      ...(redirect ? { redirect } : {}),
    }
  },
  beforeLoad: redirectIfAuthenticated,
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const { theme, setTheme } = useTheme()
  const isDark = theme === 'dark'
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [greeting] = useState(() => getGreeting())

  const { verified, redirect } = Route.useSearch()

  // Show the outcome of the email-verification redirect once, then clean the URL.
  useEffect(() => {
    if (verified === undefined) return
    if (verified) {
      toast.success('Email verified', { description: 'Your email address has been verified. You can now log in.' })
    } else {
      toast.error('Verification failed', { description: 'This verification link is invalid or has expired.' })
    }
    navigate({ to: '/auth/login', search: (prev) => ({ ...prev, verified: undefined }), replace: true })
  }, [verified, navigate])

  const toggleTheme = () => setTheme(isDark ? 'light' : 'dark')

  const [blocked, setBlocked] = useState<{ code: AccountStateCode; message: string } | null>(null)
  const resend = useMutation({
    mutationFn: (to: string) => authApi.resendVerification(to),
    onSuccess: () => toast.success('If the account still needs verification, a new link is on its way.'),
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
      else navigate({ to: '/dashboard', replace: true })
    },
    onError: (error) => {
      const code = apiErrorCode(error)
      // Account-state refusals get an explanatory panel instead of a toast.
      if (code && code in ACCOUNT_STATE) {
        setBlocked({ code: code as AccountStateCode, message: error.message })
        return
      }
      toast.error('Authentication Failed', {
        description: error.message,
      })
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setBlocked(null)
    loginMutation.mutate({ email, password })
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-background text-foreground transition-colors duration-300 font-sans p-4 sm:p-8 selection:bg-primary/20">
      
      {/* Subtle Grid Background */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_30%,transparent_100%)]" />
      
      {/* PARENT CARD WRAPPER */}
      <Card className="w-full max-w-[460px] relative z-10 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">

        <div className="p-6 sm:p-8 flex flex-col gap-8">
          
          {/* Action Buttons */}
          <div className="flex justify-between items-center w-full">
            <Link 
              to="/" 
              className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-accent active:scale-[0.97]"
            >
              <ArrowLeft className="size-4" /> Home
            </Link>
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-all active:scale-[0.95]"
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex flex-col gap-6">
            
            {/* Dynamic Header */}
            <div className="flex flex-col items-center gap-2 text-center mb-2">
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                {greeting}
              </h1>
              <p className="text-base text-muted-foreground">
                Enter your credentials to access your account
              </p>
            </div>

            {blocked && (
              <div
                role="alert"
                className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-950 dark:text-amber-100"
              >
                <p className="text-sm font-semibold">{ACCOUNT_STATE[blocked.code].title}</p>
                <p className="text-xs">{blocked.code === 'APPROVAL_REJECTED' ? blocked.message : ACCOUNT_STATE[blocked.code].body}</p>
                {blocked.code === 'EMAIL_NOT_VERIFIED' && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8"
                    disabled={resend.isPending || !email}
                    onClick={() => resend.mutate(email)}
                  >
                    {resend.isPending && <Loader2 className="mr-2 size-3.5 animate-spin" />}
                    Resend verification email
                  </Button>
                )}
              </div>
            )}

            {/* Inner Form Container */}
            <div>
              <form onSubmit={handleSubmit} className="space-y-5">
                
                {/* EMAIL INPUT */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-foreground ml-1">
                    Email Address
                  </Label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4.5 text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={loginMutation.isPending}
                      className="h-11 rounded-lg pl-10.5 pr-4 transition-all"
                    />
                  </div>
                </div>

                {/* PASSWORD INPUT */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between ml-1">
                    <Label htmlFor="password" className="text-sm font-semibold text-foreground">
                      Password
                    </Label>
                    <Link to="/auth/forget-password" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4.5 text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      disabled={loginMutation.isPending}
                      className="h-11 rounded-lg pl-10.5 pr-11 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground active:scale-[0.92] transition-transform p-0.5"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                {/* SUBMIT BUTTON */}
                <Button 
                  type="submit" 
                  disabled={loginMutation.isPending}
                  className="w-full mt-2 relative overflow-hidden bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg h-11 text-base font-semibold group"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                  
                  {loginMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 size-5 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    "Sign in"
                  )}
                </Button>

              </form>
            </div>

            {/* Footer Text */}
            <div className="text-center mt-2">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/auth/register" className="font-semibold text-primary hover:text-primary/80 hover:underline transition-colors">
                  Sign up
                </Link>
              </p>
            </div>

          </div>
        </div>
      </Card>
    </div>
  )
}
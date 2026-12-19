import { createFileRoute, Link } from "@tanstack/react-router"
import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { MailCheck } from "lucide-react"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { AuthNotice, AuthShell } from "@/components/auth/AuthShell"
import { PasswordField } from "@/components/auth/PasswordField"
import { PasswordChecklist } from "@/components/auth/PasswordChecklist"
import { isStrongPassword } from "@/lib/password"
import { isValid } from "@/lib/validation"
import { useFormDraft } from "@/hooks/use-form-draft"
import { authApi } from "@/api/auth"
import { redirectIfAuthenticated } from "@/lib/route-guards"
import { SchoolSelect } from "../dashboard/_school/_components/SchoolSelect"

export const Route = createFileRoute("/_domain/auth/register")({
  beforeLoad: redirectIfAuthenticated,
  component: RegisterPage,
})

function RegisterPage() {
  const { draft, errors, serverError, set, check, onError } = useFormDraft(
    true,
    null,
    { name: "", email: "", schoolId: "", password: "", confirmedPassword: "" },
    (d) => ({
      name: d.name.trim() ? undefined : "Enter your name.",
      email:
        d.email.trim() && isValid("email", d.email)
          ? undefined
          : "Enter a valid email.",
      schoolId: d.schoolId ? undefined : "Choose your school.",
      password: isStrongPassword(d.password)
        ? undefined
        : "Your password does not meet the requirements below.",
      confirmedPassword:
        d.password === d.confirmedPassword
          ? undefined
          : "Passwords do not match.",
    })
  )
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null)

  const register = useMutation({
    mutationFn: authApi.register,
    onSuccess: () => setRegisteredEmail(draft.email.trim()),
    onError,
  })
  const resend = useMutation({
    mutationFn: (to: string) => authApi.resendVerification(to),
    onSuccess: () =>
      toast.success(
        "If the account still needs verification, a new link is on its way."
      ),
    onError: (err: Error) => toast.error(err.message),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!check()) return
    register.mutate({
      name: draft.name.trim(),
      email: draft.email.trim(),
      password: draft.password,
      confirmed_password: draft.confirmedPassword,
      school_id: draft.schoolId,
    })
  }

  if (registeredEmail) {
    return (
      <AuthShell eyebrow="Account created" title="Check your email">
        <AuthNotice icon={MailCheck} title="Almost there">
          <p>
            We sent a verification link to{" "}
            <span className="font-medium text-foreground">
              {registeredEmail}
            </span>
            . It is valid for 24 hours.
          </p>
          <p>
            After you verify, an administrator reviews your account. We'll email
            you when you can sign in.
          </p>
          <Button
            variant="secondary"
            loading={resend.isPending}
            onClick={() => resend.mutate(registeredEmail)}
          >
            Resend verification email
          </Button>
        </AuthNotice>
      </AuthShell>
    )
  }

  const busy = register.isPending

  return (
    <AuthShell
      eyebrow="Teacher onboarding"
      title="Create a teacher account"
      description="Teachers sign up with their school. An administrator approves new accounts before first sign-in."
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <Field label="Full name" error={errors.name}>
          <Input
            autoComplete="name"
            value={draft.name}
            onChange={(e) => set({ name: e.target.value })}
            disabled={busy}
          />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input
            type="email"
            autoComplete="email"
            placeholder="name@school.edu.kh"
            value={draft.email}
            onChange={(e) => set({ email: e.target.value })}
            disabled={busy}
          />
        </Field>
        <Field
          label="School"
          hint="Can't find your school? Contact the Damra team to have it added."
          error={errors.schoolId}
        >
          <SchoolSelect
            value={draft.schoolId}
            onChange={(schoolId) => set({ schoolId })}
            placeholder="Search for your school…"
            disabled={busy}
          />
        </Field>
        <FieldGroup>
          <PasswordField
            label="Password"
            autoComplete="new-password"
            value={draft.password}
            onChange={(e) => set({ password: e.target.value })}
            error={errors.password}
            disabled={busy}
          />
          <PasswordField
            label="Confirm password"
            autoComplete="new-password"
            value={draft.confirmedPassword}
            onChange={(e) => set({ confirmedPassword: e.target.value })}
            error={errors.confirmedPassword}
            disabled={busy}
          />
        </FieldGroup>
        <PasswordChecklist password={draft.password} />

        {serverError && <Alert variant="destructive">{serverError}</Alert>}

        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Create account
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            to="/auth/login"
            className="font-medium text-primary-text hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}

import { useState } from "react"
import { useOnChange } from "@/hooks/use-on-change"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/useAuthStore"
import { useUpdateProfileMutation } from "../_hooks/useProfile"
import { Loader2, User, Mail, Save } from "lucide-react"

export function ProfileDetailsCard() {
  const user = useAuthStore((state) => state.user)
  const [name, setName] = useState(user?.name || "")
  const [email, setEmail] = useState(user?.email || "")

  const updateMutation = useUpdateProfileMutation()

  useOnChange([user], () => {
    if (user) {
      setName(user.name)
      setEmail(user.email)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    updateMutation.mutate({ name: name.trim(), email: email.trim() })
  }

  const isPending = updateMutation.isPending
  const isUnchanged = name === user?.name && email === user?.email

  return (
    <Card className="overflow-hidden transition-all duration-300">
      <CardHeader className="px-6 pt-6 pb-4">
        <CardTitle className="text-base font-bold">Profile Details</CardTitle>
        <CardDescription className="text-xs font-medium">
          Update your personal name and email mapping across the platform.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6 pb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="name"
              className="text-xs leading-none font-semibold text-foreground"
            >
              Full Name
            </Label>
            <div className="group relative">
              <User className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground transition-colors duration-160 group-focus-within:text-primary" />
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={isPending}
                className="pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="email"
              className="text-xs leading-none font-semibold text-foreground"
            >
              Email Address
            </Label>
            <div className="group relative">
              <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground transition-colors duration-160 group-focus-within:text-primary" />
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isPending}
                className="pl-9"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={isPending || isUnchanged}
              className="group relative overflow-hidden"
            >
              <div className="absolute inset-0 h-full w-full -translate-x-full bg-gradient-to-r from-white/0 via-white/20 to-white/0 group-hover:animate-[shimmer_1.5s_infinite]"></div>

              <span className="relative flex items-center justify-center gap-1.5">
                {isPending ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="size-3.5" />
                    Save Changes
                  </>
                )}
              </span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

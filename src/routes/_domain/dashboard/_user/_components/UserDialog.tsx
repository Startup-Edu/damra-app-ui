import { useState, useRef } from "react"
import { useResetOnOpen } from "@/hooks/use-on-change"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  useCreateUserMutation,
  useUpdateUserMutation,
  useRolesDropdownQuery,
} from "../_hooks/useUsers"
import {
  buildCreateUserPayload,
  buildUpdateUserPayload,
} from "../_lib/userPayload"
import type { UserItem } from "../_types/users.types"
import { Loader2, Camera, User, AlertTriangle } from "lucide-react"

interface UserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: UserItem | null
}

export function UserDialog({ open, onOpenChange, user }: UserDialogProps) {
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [roleId, setRoleId] = useState("")
  const [isActive, setIsActive] = useState(true)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const [validationError, setValidationError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const createMutation = useCreateUserMutation()
  const updateMutation = useUpdateUserMutation()

  // Fetch active roles list when modal opens
  const { data: rolesResponse, isLoading: rolesLoading } =
    useRolesDropdownQuery(open)
  const roles = rolesResponse?.data || []

  const isEditing = !!user
  const isLoading =
    createMutation.isPending || updateMutation.isPending || rolesLoading

  useResetOnOpen(open, user, () => {
    if (user) {
      setEmail(user.email)
      setName(user.name)
      setPassword("")
      setRoleId(user.roles?.[0]?.id || "")
      setIsActive(user.is_active)
      setImagePreview(null)
    } else {
      setEmail("")
      setName("")
      setPassword("")
      setRoleId("")
      setIsActive(true)
      setImagePreview(null)
    }
    setValidationError("")
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      setValidationError("Image size must be less than 2MB")
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64String = reader.result as string
      setImagePreview(base64String)
    }
    reader.readAsDataURL(file)
  }

  const triggerFileSelect = () => {
    fileInputRef.current?.click()
  }

  const validatePasswordStrength = (pass: string) => {
    if (pass.length < 8) return "Password must be at least 8 characters long."
    if (!/[A-Z]/.test(pass))
      return "Password must contain at least one uppercase letter."
    if (!/[a-z]/.test(pass))
      return "Password must contain at least one lowercase letter."
    if (!/\d/.test(pass)) return "Password must contain at least one number."
    if (!/[^A-Za-z0-9]/.test(pass))
      return "Password must contain at least one special character."
    return null
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setValidationError("")

    if (!email.trim() || !name.trim() || !roleId) {
      setValidationError("Email, Name, and Role are required")
      return
    }

    if (!isEditing) {
      if (!password) {
        setValidationError("Password is required for new users")
        return
      }
      const passwordError = validatePasswordStrength(password)
      if (passwordError) {
        setValidationError(passwordError)
        return
      }
    }

    if (isEditing && user) {
      updateMutation.mutate(
        {
          id: user.id,
          data: buildUpdateUserPayload({ email, name, roleId, isActive }),
        },
        {
          onSuccess: (res) => {
            if (res.success) onOpenChange(false)
          },
        }
      )
    } else {
      createMutation.mutate(
        buildCreateUserPayload({ email, name, password, roleId, isActive }),
        {
          onSuccess: (res) => {
            if (res.success) onOpenChange(false)
          },
        }
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="custom-scrollbar max-h-[90vh] overflow-y-auto shadow-xl sm:max-w-[480px]">
        <DialogHeader className="space-y-1.5">
          <DialogTitle className="text-lg font-bold">
            {isEditing ? "Modify User Profile" : "Register New User"}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {isEditing
              ? "Update account information, modify roles, or toggle access permissions."
              : "Add a new member to the admin system. Fill in their authentication details."}
          </DialogDescription>
        </DialogHeader>

        <form
          data-base-ui-swipe-ignore=""
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {isEditing && (
            <div className="flex flex-col items-center gap-2 pb-2">
              <div
                className="group relative cursor-pointer"
                onClick={triggerFileSelect}
              >
                <div className="flex size-16 items-center justify-center overflow-hidden rounded-full border-2 border-border bg-muted">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Avatar Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="size-8 text-muted-foreground" />
                  )}
                </div>
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <Camera className="size-4 text-white" />
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground">
                Click to upload photo
              </span>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
                disabled={isLoading}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="user-name" className="text-[11px] font-semibold">
                Full Name
              </Label>
              <Input
                id="user-name"
                placeholder="e.g. Phun Koko"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="user-email" className="text-[11px] font-semibold">
                Email Address
              </Label>
              <Input
                id="user-email"
                type="email"
                placeholder="e.g. name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </div>

          {!isEditing && (
            <div className="space-y-1.5">
              <Label htmlFor="user-pass" className="text-[11px] font-semibold">
                Temporary Password
              </Label>
              <Input
                id="user-pass"
                type="password"
                placeholder="Must include A-Z, a-z, 0-9 & special character"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
              <p className="text-[9px] leading-tight text-muted-foreground">
                Requires minimum 8 characters with at least one uppercase,
                lowercase, number, and symbol.
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="user-role" className="text-[11px] font-semibold">
              Assigned Role
            </Label>
            <Select
              value={roleId}
              onValueChange={setRoleId}
              disabled={isLoading}
            >
              <SelectTrigger id="user-role" className="w-full">
                <SelectValue placeholder="Select a role..." />
              </SelectTrigger>
              <SelectContent>
                {rolesLoading ? (
                  <SelectItem value="loading" disabled>
                    Loading system roles...
                  </SelectItem>
                ) : roles.length === 0 ? (
                  <SelectItem value="no-roles" disabled>
                    No active roles found
                  </SelectItem>
                ) : (
                  roles.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-3.5 pt-1.5">
            <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
              <div className="space-y-0.5">
                <Label
                  htmlFor="user-status"
                  className="text-[11px] font-semibold"
                >
                  Allow System Access
                </Label>
                <p className="text-[9px] text-muted-foreground">
                  Inactive users will be blocked from logging into the portal.
                </p>
              </div>
              <Switch
                id="user-status"
                checked={isActive}
                onCheckedChange={setIsActive}
                disabled={isLoading}
              />
            </div>
          </div>

          {validationError && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p className="text-xs leading-tight font-medium">
                {validationError}
              </p>
            </div>
          )}

          <DialogFooter className="border-t border-border pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 size-3.5 animate-spin" />}
              {isEditing ? "Save Profile" : "Register User"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

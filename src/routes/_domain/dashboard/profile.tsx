import { createFileRoute } from "@tanstack/react-router"
import { PageHeader } from "@/components/ui/page-header"
import { ProfileDetailsCard } from "./_profile/_components/ProfileDetailsCard"
import { ChangePasswordCard } from "./_profile/_components/ChangePasswordCard"

export const Route = createFileRoute("/_domain/dashboard/profile")({
  component: ProfilePage,
})

function ProfilePage() {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 text-foreground">
      {/* Page Header */}
      <PageHeader
        title="Account Settings"
        description="Manage your profile information and account security details."
      />

      {/* Profile Details Card */}
      <ProfileDetailsCard />

      {/* Change Password Card */}
      <ChangePasswordCard />
    </div>
  )
}

export default ProfilePage

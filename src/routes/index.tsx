import { createFileRoute, redirect } from "@tanstack/react-router"

// The public landing page is in damra-play. Signed-out visitors go on to sign-in.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard", replace: true })
  },
})

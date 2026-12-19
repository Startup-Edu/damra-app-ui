import { Outlet } from "@tanstack/react-router"

export function BlankLayout({ children }: { children?: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-background transition-colors">
      {/* Renders whatever page is matched inside this layout */}
      {children || <Outlet />}
    </div>
  )
}

import { Outlet } from "@tanstack/react-router"
import { Sidebar } from "@/components/layouts/Sidebar"
import { Header } from "@/components/layouts/Header"
import { useLayoutStore } from "@/store/useLayoutStore"
import { cn } from "@/lib/utils"

export function DefaultLayout({ children }: { children?: React.ReactNode }) {
  const collapsed = useLayoutStore((state) => state.collapsed)

  return (
    <div className="flex min-h-screen w-full">
      <Sidebar />

      <div
        className={cn(
          // Same duration/easing as the sidebar's width so the two edges move together.
          "flex min-w-0 flex-1 flex-col transition-[margin] duration-200 ease-out motion-reduce:transition-none",
          collapsed ? "lg:ml-20" : "lg:ml-64"
        )}
      >
        <Header />

        {/* Capped, so rows stay easy to follow on wide screens. */}
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  )
}

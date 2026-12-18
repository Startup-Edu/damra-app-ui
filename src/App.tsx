import { RouterProvider, createRouter } from "@tanstack/react-router"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useEffect } from "react"
import { useAuthStore } from "@/store/useAuthStore"
import { ApiError, setUnauthorizedHandler } from "@/api/client"
import { routeTree } from "./routeTree.gen"
import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { PendingPage } from "@/components/status-page"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      gcTime: 10 * 60 * 1000,
      refetchOnWindowFocus: false,
      // Retry once for network/5xx errors only; 4xx (auth, validation, not found) won't change on retry.
      retry: (failureCount, error) =>
        failureCount < 1 &&
        !(
          error instanceof ApiError &&
          error.status >= 400 &&
          error.status < 500
        ),
    },
  },
})
const router = createRouter({
  routeTree,
  // Shown while beforeLoad guards (session check) and lazy route chunks resolve.
  defaultPendingComponent: PendingPage,
  defaultPendingMs: 300,
  defaultPreload: "intent",
})

// Session could not be refreshed: drop local auth state; route guards redirect to login.
setUnauthorizedHandler(() => {
  queryClient.clear()
  useAuthStore.getState().clearAuth()
})

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router
  }
}

export function App() {
  const loadUser = useAuthStore((state) => state.loadUser)

  useEffect(() => {
    loadUser()
  }, [loadUser])

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="theme">
        <TooltipProvider>
          <RouterProvider router={router} />
          {/* Mount Toaster globally here */}
          <Toaster position="top-center" />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App

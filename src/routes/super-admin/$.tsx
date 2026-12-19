import { createFileRoute, redirect } from "@tanstack/react-router"

// Legacy URLs: the dashboard moved from /super-admin/* to /dashboard/*
// (2026-11-15). Keeps old bookmarks and email links working.
const RENAMED: Record<string, string> = {
  quizepack: "quiz-packages",
  questiontype: "question-types",
}

export const Route = createFileRoute("/super-admin/$")({
  beforeLoad: ({ params, location }) => {
    const [first = "", ...rest] = (params._splat ?? "").split("/")
    const path = [RENAMED[first] ?? first, ...rest].filter(Boolean).join("/")
    throw redirect({
      href: `/dashboard${path ? `/${path}` : ""}${location.searchStr}`,
      replace: true,
    })
  },
})

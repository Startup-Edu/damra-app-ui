import { useState } from "react"

/**
 * Runs `fn` during render whenever any value in `deps` changes (Object.is),
 * including the first render.
 *
 * This is React's "adjusting state when a prop changes" pattern
 * (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes),
 * packaged as a hook. Use it instead of `useEffect(() => setX(...), [prop])`:
 * the component re-renders immediately with the new state instead of painting
 * once with stale values and rendering again.
 *
 * Rules: `fn` may only set state of THIS component. Never write to external
 * stores (TanStack Form, zustand…) from it — keep an effect for that.
 * Pass stable values in `deps` (query results, memoised values), never
 * `data ?? []` literals that are new on every render.
 */
export function useOnChange(deps: readonly unknown[], fn: () => void): void {
  const [prev, setPrev] = useState<readonly unknown[] | null>(null)
  const changed =
    prev === null ||
    prev.length !== deps.length ||
    deps.some((d, i) => !Object.is(d, prev[i]))
  if (changed) {
    setPrev(deps)
    fn()
  }
}

/**
 * Re-initialises a dialog's form state when it opens, or when the record it
 * edits changes while open.
 *
 *   useResetOnOpen(open, category, () => {
 *     setName(category?.name ?? '')
 *   })
 */
export function useResetOnOpen(
  open: boolean,
  source: unknown,
  reset: () => void
): void {
  useOnChange([open, open ? source : null], () => {
    if (open) reset()
  })
}

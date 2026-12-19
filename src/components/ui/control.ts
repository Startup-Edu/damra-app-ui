/**
 * The one look shared by everything people type in or pick from: inputs,
 * textareas, selects and date pickers. Height is set by each control.
 * Text is 16px on touch screens, because iOS zooms the page for anything less.
 */
export const controlClass =
  "w-full min-w-0 rounded-md border border-input bg-card text-sm text-foreground transition-colors duration-120 placeholder:text-subtle-foreground hover:border-muted-foreground focus-visible:border-ring focus-visible:outline-3 focus-visible:outline-offset-0 focus-visible:outline-ring/20 data-[state=open]:not-aria-invalid:border-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:outline-destructive/20 pointer-coarse:text-base"

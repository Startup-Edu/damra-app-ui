/**
 * The browser's own email and link rules, for forms that show errors in the
 * field instead of the browser's bubble. An empty value is valid.
 */
export function isValid(type: "email" | "url", value: string): boolean {
  const input = document.createElement("input")
  input.type = type
  input.value = value.trim()
  return input.validity.valid
}

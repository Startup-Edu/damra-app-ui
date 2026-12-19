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

/** Message for a number field that isn't a whole number in range, or undefined. */
export function numberError(
  value: string,
  min: number,
  max = Infinity
): string | undefined {
  const n = Number(value)
  if (value.trim() && Number.isInteger(n) && n >= min && n <= max) return
  return max === Infinity
    ? `Enter a whole number, ${min} or more.`
    : `Enter a whole number from ${min} to ${max}.`
}

/** Mirrors the API password policy (auth.schema strongPassword). */
export function passwordChecks(password: string) {
  return {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  }
}

export const isStrongPassword = (password: string) =>
  Object.values(passwordChecks(password)).every(Boolean)

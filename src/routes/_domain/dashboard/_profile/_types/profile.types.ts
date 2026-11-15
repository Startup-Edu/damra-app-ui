export interface AdminProfile {
  id: string
  name: string
  email: string
  created_at: string
}

export interface UpdateProfileDTO {
  name: string
  email: string
}

// Request bodies are snake_case on the wire (the API camelCases them).
export interface ChangePasswordDTO {
  current_password: string
  password: string
  confirmed_password: string
}

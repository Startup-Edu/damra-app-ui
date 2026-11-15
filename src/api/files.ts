import { apiClient } from './client'

export type FileVisibility = 'private' | 'public'

export interface UploadedFileData {
  file_id: string
  original_name: string
  visibility: FileVisibility
  /** Short-lived on S3/R2: fine for an immediate preview, never store it. */
  url: string
  /** Stable URL (public files only). Store this on records: icon_url, logo_url… */
  public_url: string | null
  mime_type: string
  size_bytes: number
}

export interface UploadFileResponse {
  code: number
  success: boolean
  message: string
  data: UploadedFileData
}

/**
 * Uploads a file to POST /api/files/upload.
 * `visibility: 'public'` is for non-personal catalogue images only (category
 * icons, school logos, thumbnails). Personal files (ID cards…) stay private.
 */
export async function uploadFileApi(
  file: File | Blob,
  fileName?: string,
  visibility: FileVisibility = 'private',
): Promise<UploadFileResponse> {
  const formData = new FormData()
  // Fields before the file so multer has them when it reaches the file part.
  formData.append('visibility', visibility)
  if (file instanceof File) {
    formData.append('file', file)
  } else {
    formData.append('file', file, fileName || 'upload.webp')
  }

  return apiClient.upload<UploadFileResponse>('/files/upload', formData)
}

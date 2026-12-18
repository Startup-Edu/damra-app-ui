import { useState, useRef, useCallback } from "react"
import { useOnChange } from "@/hooks/use-on-change"
import { Link as LinkIcon, Trash2, UploadCloud } from "lucide-react"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import {
  compressImage,
  formatBytes,
  isImageFile,
  type CompressionOptions,
  type CompressionResult,
} from "@/utils/image-compression"
import { uploadFileApi } from "@/api/files"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export interface ImageUploadProps {
  /** Current image URL */
  value?: string | null
  /** Callback when the image URL changes (null on removal) */
  onChange?: (url: string | null) => void
  /** Optional callback fired when compression completes with stats */
  onCompressionComplete?: (result: CompressionResult) => void
  /** Optional callback with the compressed File object */
  onFileSelect?: (file: File | null) => void
  /** Label for the upload control */
  label?: string
  /** Subtitle / hint */
  description?: string
  /** Max file size in megabytes before compression (default: 10) */
  maxSizeMB?: number
  /** Compression settings */
  compression?: CompressionOptions
  /** Disabled state */
  disabled?: boolean
  /** Custom class for root container */
  className?: string
  /** Whether to allow direct URL pasting (default: true) */
  allowDirectUrl?: boolean
  /**
   * Auto upload to /api/files/upload upon selection & compression (default: true).
   * Uploads are PUBLIC catalogue images with a stable URL — never use this
   * component for personal documents (ID cards etc.).
   */
  autoUpload?: boolean
}

type UploadState = "idle" | "compressing" | "uploading" | "success" | "error"

export function ImageUpload({
  value,
  onChange,
  onCompressionComplete,
  onFileSelect,
  label,
  description,
  maxSizeMB = 10,
  compression = {
    maxWidth: 600,
    maxHeight: 600,
    quality: 0.82,
    format: "image/webp",
  },
  disabled = false,
  className,
  allowDirectUrl = true,
  autoUpload = true,
}: ImageUploadProps) {
  const [localPreview, setLocalPreview] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [uploadState, setUploadState] = useState<UploadState>("idle")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [compressionStats, setCompressionStats] =
    useState<CompressionResult | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [urlMode, setUrlMode] = useState(false)
  const [manualUrl, setManualUrl] = useState(value || "")

  const inputRef = useRef<HTMLInputElement>(null)

  useOnChange([value], () => {
    setManualUrl(value || "")
    if (!value) setLocalPreview(null)
  })

  const handleProcessFile = useCallback(
    async (rawFile: File) => {
      setErrorMessage(null)

      if (!isImageFile(rawFile)) {
        const msg = "Selected file must be an image (PNG, JPG, WebP, SVG, GIF)."
        setErrorMessage(msg)
        toast.error(msg)
        return
      }

      if (rawFile.size > maxSizeMB * 1024 * 1024) {
        const msg = `File is too large (${formatBytes(rawFile.size)}). Max allowed size is ${maxSizeMB} MB.`
        setErrorMessage(msg)
        toast.error(msg)
        return
      }

      try {
        setUploadState("compressing")

        // 1. Client-side browser compression
        const result = await compressImage(rawFile, compression)
        setCompressionStats(result)
        // Show compressed preview IMMEDIATELY in browser
        setLocalPreview(result.previewUrl)
        onCompressionComplete?.(result)
        onFileSelect?.(result.file)

        // 2. Upload to backend if autoUpload is enabled
        if (autoUpload) {
          setUploadState("uploading")
          // The URL is stored on a record, so it must not expire: upload as a public
          // catalogue image and keep the stable public_url (the raw `url` is presigned).
          const uploadRes = await uploadFileApi(
            result.file,
            result.file.name,
            "public"
          )

          const returnedUrl = uploadRes.data?.public_url ?? uploadRes.data?.url
          if (uploadRes.success && returnedUrl) {
            setUploadState("success")
            onChange?.(returnedUrl)
            toast.success("Image compressed and uploaded successfully!")
          } else {
            throw new Error(uploadRes.message || "Upload failed")
          }
        } else {
          // If not auto-uploading, set preview URL as temporary value
          setUploadState("success")
          onChange?.(result.previewUrl)
        }
      } catch (err) {
        console.error("Image upload/compression error:", err)
        const errorMsg =
          err instanceof Error && err.message
            ? err.message
            : "Failed to process image"
        setErrorMessage(errorMsg)
        setUploadState("error")
        toast.error(errorMsg)
      }
    },
    [
      autoUpload,
      compression,
      maxSizeMB,
      onChange,
      onCompressionComplete,
      onFileSelect,
    ]
  )

  const handleDrag = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (disabled) return

      if (e.type === "dragenter" || e.type === "dragover") {
        setDragActive(true)
      } else if (e.type === "dragleave") {
        setDragActive(false)
      }
    },
    [disabled]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setDragActive(false)
      if (disabled) return

      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleProcessFile(e.dataTransfer.files[0])
      }
    },
    [disabled, handleProcessFile]
  )

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleProcessFile(e.target.files[0])
    }
    // reset input value so re-uploading the same file triggers change
    if (inputRef.current) {
      inputRef.current.value = ""
    }
  }

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation()
    setLocalPreview(null)
    setCompressionStats(null)
    setErrorMessage(null)
    setUploadState("idle")
    onChange?.(null)
    onFileSelect?.(null)
    setManualUrl("")
  }

  const handleManualUrlApply = () => {
    if (!manualUrl.trim()) {
      setLocalPreview(null)
      onChange?.(null)
      return
    }
    try {
      new URL(manualUrl.trim())
      setLocalPreview(null)
      onChange?.(manualUrl.trim())
      setErrorMessage(null)
      setCompressionStats(null)
      toast.success("Image URL applied.")
    } catch {
      setErrorMessage("Please enter a valid HTTP/HTTPS URL.")
    }
  }

  const displayUrl = localPreview || value
  const busy = uploadState === "compressing" || uploadState === "uploading"
  const busyText = uploadState === "compressing" ? "Compressing…" : "Uploading…"
  const pickFile = () => inputRef.current?.click()

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          {label && <p className="text-sm font-medium">{label}</p>}
          {description && (
            <p className="text-xs text-muted-foreground">{description}</p>
          )}
        </div>
        {allowDirectUrl && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            className="text-muted-foreground"
            onClick={() => setUrlMode((prev) => !prev)}
          >
            <LinkIcon />
            {urlMode ? "Upload a file" : "Paste a link"}
          </Button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
        className="hidden"
        aria-label={label ?? "Image file"}
        disabled={disabled}
        onChange={handleFileInputChange}
      />

      {urlMode && (
        <div className="flex items-center gap-2">
          <Input
            aria-label="Image link"
            placeholder="https://example.com/image.webp"
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            disabled={disabled}
          />
          <Button
            type="button"
            variant="secondary"
            onClick={handleManualUrlApply}
            disabled={disabled}
          >
            Apply
          </Button>
        </div>
      )}

      {displayUrl ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-muted p-3">
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            aria-label="View full size"
            className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-card"
          >
            <img
              src={displayUrl}
              alt=""
              className="size-full object-contain p-1"
              onError={() => {
                if (!localPreview) {
                  setErrorMessage("Unable to preview image from URL.")
                }
              }}
            />
          </button>

          <div className="min-w-32 flex-1">
            <p className="truncate text-sm font-medium">
              {compressionStats?.file.name || "Current image"}
            </p>
            <p
              role="status"
              className="text-xs text-muted-foreground tabular-nums"
            >
              {busy
                ? busyText
                : compressionStats &&
                  `${formatBytes(compressionStats.originalSizeBytes)} → ${formatBytes(compressionStats.compressedSizeBytes)}`}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={pickFile}
              disabled={disabled}
              loading={busy}
            >
              Change
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:bg-destructive-soft hover:text-destructive"
              onClick={handleRemove}
              disabled={disabled || busy}
              aria-label="Remove image"
            >
              <Trash2 />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || busy}
          onClick={pickFile}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-input px-4 py-6 text-center transition-colors duration-120 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50",
            dragActive && "border-primary bg-primary-soft"
          )}
        >
          {busy ? (
            <Spinner className="mb-1 size-5" />
          ) : (
            <UploadCloud
              aria-hidden
              className="mb-1 size-5 text-muted-foreground"
            />
          )}
          <span className="text-sm font-medium">
            {busy
              ? busyText
              : dragActive
                ? "Drop the image here"
                : "Choose an image or drop it here"}
          </span>
          <span className="text-xs text-muted-foreground">
            PNG, JPG, WebP, SVG or GIF, up to {maxSizeMB} MB
          </span>
        </button>
      )}

      {errorMessage && <Alert variant="destructive">{errorMessage}</Alert>}

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent size="lg" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Image preview</DialogTitle>
          </DialogHeader>
          <DialogBody>
            {displayUrl && (
              <img
                src={displayUrl}
                alt={label ?? "Uploaded image"}
                className="mx-auto max-h-[60dvh] rounded-md object-contain"
              />
            )}
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  )
}

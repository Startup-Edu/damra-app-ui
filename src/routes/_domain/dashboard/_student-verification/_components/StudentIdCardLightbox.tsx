import { useState } from "react"
import { ExternalLink, ImageOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { EmptyState } from "@/components/ui/shared"

interface StudentIdCardLightboxProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  studentName: string
  imageUrl: string | null
  gradeName?: string
}

export function StudentIdCardLightbox({
  open,
  onOpenChange,
  studentName,
  imageUrl,
  gradeName,
}: StudentIdCardLightboxProps) {
  const [hasError, setHasError] = useState(false)
  const showImage = !!imageUrl && !hasError

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Student ID card</DialogTitle>
          <DialogDescription>
            {[studentName, gradeName].filter(Boolean).join(" · ")}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <div className="flex min-h-64 items-center justify-center rounded-lg bg-muted">
            {showImage ? (
              <img
                src={imageUrl}
                alt={`ID card of ${studentName}`}
                className="max-h-[60dvh] max-w-full rounded-lg object-contain"
                onError={() => setHasError(true)}
              />
            ) : (
              <EmptyState
                icon={ImageOff}
                title={
                  imageUrl
                    ? "Couldn't load the image"
                    : "Photo removed after review"
                }
                description={
                  imageUrl
                    ? "The link may have expired. Refresh the list and open it again."
                    : "ID photos are deleted once a request is approved or rejected."
                }
              />
            )}
          </div>
        </DialogBody>
        {showImage && (
          <DialogFooter>
            <Button variant="secondary" asChild>
              <a href={imageUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink />
                Open full size
              </a>
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { UploadCloud, Code2 } from "lucide-react"

interface ImportInputTabsProps {
  activeTab: "file" | "raw"
  setActiveTab: (tab: "file" | "raw") => void
  jsonText: string
  setJsonText: (text: string) => void
  selectedFileName: string | null
  fileInputId: string
  handleFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
}

export function ImportInputTabs({
  activeTab,
  setActiveTab,
  jsonText,
  setJsonText,
  selectedFileName,
  fileInputId,
  handleFileUpload,
}: ImportInputTabsProps) {
  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) =>
        setActiveTab(v as ImportInputTabsProps["activeTab"])
      }
      className="w-full"
    >
      <TabsList className="mb-4 grid h-9 w-[320px] grid-cols-2">
        <TabsTrigger value="file" className="gap-1.5 text-xs">
          <UploadCloud className="size-3.5" /> JSON File Upload
        </TabsTrigger>
        <TabsTrigger value="raw" className="gap-1.5 text-xs">
          <Code2 className="size-3.5" /> Paste Raw JSON
        </TabsTrigger>
      </TabsList>

      {/* Tab 1: File Dropzone */}
      <TabsContent value="file" className="mt-0">
        <label
          htmlFor={fileInputId}
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/20 p-8 transition-colors hover:bg-muted/40"
        >
          <UploadCloud className="mb-2 size-8 text-muted-foreground" />
          <span className="text-xs font-semibold text-foreground">
            {selectedFileName
              ? selectedFileName
              : "Drop your .json file here, or click to browse"}
          </span>
          <span className="mt-1 text-[10px] text-muted-foreground">
            Supports JSON array of question objects
          </span>
          <input
            id={fileInputId}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleFileUpload}
          />
        </label>
      </TabsContent>

      {/* Tab 2: Raw JSON Textarea */}
      <TabsContent value="raw" className="mt-0">
        <Textarea
          placeholder='[&#10;  {&#10;    "question_text_en": "Sample Question",&#10;    "question_text_kh": "សំណួរគំរូ",&#10;    "question_type": "MCQ"&#10;  }&#10;]'
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          className="h-44 resize-none font-mono text-xs leading-relaxed"
        />
      </TabsContent>
    </Tabs>
  )
}

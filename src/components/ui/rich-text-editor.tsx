import * as React from "react"
import { Node } from "@tiptap/core"
import { Document } from "@tiptap/extension-document"
import { Subscript } from "@tiptap/extension-subscript"
import { Superscript } from "@tiptap/extension-superscript"
import { Placeholder } from "@tiptap/extensions"
import {
  EditorContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  useEditor,
  useEditorState,
  type ChainedCommands,
  type Editor,
  type ReactNodeViewProps,
} from "@tiptap/react"
import { StarterKit } from "@tiptap/starter-kit"
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Radical,
  Redo2,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Underline,
  Undo2,
  type LucideIcon,
} from "lucide-react"
import { Toolbar } from "radix-ui"

import { Button } from "@/components/ui/button"
import { controlClass } from "@/components/ui/control"
import { useFieldControl } from "@/components/ui/field"
import { FormulaText } from "@/components/ui/rich-text"
import { fromEditor, toEditorHtml } from "@/lib/rich-text"
import { cn } from "@/lib/utils"

const FormulaDialog = React.lazy(() => import("./formula-dialog"))

function FormulaView({ node, selected }: ReactNodeViewProps) {
  return (
    <NodeViewWrapper
      as="span"
      className={cn(
        "cursor-pointer rounded-xs px-0.5 hover:bg-accent",
        selected && "bg-accent outline-2 outline-ring/40"
      )}
    >
      <FormulaText latex={node.attrs.latex} />
    </NodeViewWrapper>
  )
}

const Formula = Node.create({
  name: "formula",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes: () => ({
    latex: {
      default: "",
      parseHTML: (element) => element.getAttribute("data-formula"),
      renderHTML: ({ latex }) => ({ "data-formula": latex }),
    },
  }),
  parseHTML: () => [{ tag: "span[data-formula]" }],
  renderHTML: ({ node, HTMLAttributes }) => [
    "span",
    HTMLAttributes,
    `\\(${node.attrs.latex}\\)`,
  ],
  renderText: ({ node }) => `\\(${node.attrs.latex}\\)`,
  addNodeView: () => ReactNodeViewRenderer(FormulaView),
})

const unused = {
  blockquote: false,
  code: false,
  codeBlock: false,
  heading: false,
  horizontalRule: false,
  link: false,
} as const

/** Strikethrough has no button, but text that has it keeps it. */
const MULTI_LINE = [StarterKit.configure(unused)]
const SINGLE_LINE = [
  Document.extend({ content: "paragraph" }),
  StarterKit.configure({
    ...unused,
    document: false,
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    bulletList: false,
    orderedList: false,
    listItem: false,
    listKeymap: false,
    hardBreak: false,
    trailingNode: false,
  }),
]

interface Tool {
  name: string
  label: string
  icon: LucideIcon
  run: (chain: ChainedCommands) => ChainedCommands
}

const SCRIPTS: Tool[] = [
  {
    name: "superscript",
    label: "Superscript (x²)",
    icon: SuperscriptIcon,
    run: (c) => c.unsetSubscript().toggleSuperscript(),
  },
  {
    name: "subscript",
    label: "Subscript (H₂O)",
    icon: SubscriptIcon,
    run: (c) => c.unsetSuperscript().toggleSubscript(),
  },
]
const FORMATS: Tool[] = [
  {
    name: "bold",
    label: "Bold",
    icon: Bold,
    run: (c) => c.toggleBold(),
  },
  {
    name: "italic",
    label: "Italic",
    icon: Italic,
    run: (c) => c.toggleItalic(),
  },
  {
    name: "underline",
    label: "Underline",
    icon: Underline,
    run: (c) => c.toggleUnderline(),
  },
  {
    name: "bulletList",
    label: "Bulleted list",
    icon: List,
    run: (c) => c.toggleBulletList(),
  },
  {
    name: "orderedList",
    label: "Numbered list",
    icon: ListOrdered,
    run: (c) => c.toggleOrderedList(),
  },
  ...SCRIPTS,
]

function ToolButton({
  label,
  icon: Icon,
  active,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "children"> & {
  label: string
  icon: LucideIcon
  active?: boolean
}) {
  return (
    <Toolbar.Button asChild>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={label}
        title={label}
        aria-pressed={active}
        className="text-muted-foreground aria-pressed:bg-sidebar-active aria-pressed:text-primary-text"
        {...props}
      >
        <Icon className="size-4" />
      </Button>
    </Toolbar.Button>
  )
}

function Tools({
  editor,
  singleLine,
  onFormula,
}: {
  editor: Editor
  singleLine: boolean
  onFormula: () => void
}) {
  const tools = singleLine ? SCRIPTS : FORMATS
  const { active, canUndo, canRedo } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      active: tools.filter((t) => editor.isActive(t.name)).map((t) => t.name),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  })
  return (
    <Toolbar.Root
      aria-label="Formatting"
      // Keeps the cursor in the text.
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        "flex shrink-0 flex-wrap items-center gap-0.5 p-1",
        // Only the box being used shows its buttons; their place is kept.
        "invisible group-focus-within/editor:visible",
        singleLine &&
          "max-sm:hidden max-sm:pt-0 max-sm:group-data-used/editor:visible max-sm:group-data-used/editor:flex"
      )}
    >
      {tools.map((tool) => (
        <ToolButton
          key={tool.name}
          label={tool.label}
          icon={tool.icon}
          active={active.includes(tool.name)}
          onClick={() => tool.run(editor.chain().focus()).run()}
        />
      ))}
      <ToolButton label="Formula" icon={Radical} onClick={onFormula} />
      {!singleLine && (
        <>
          <ToolButton
            label="Undo"
            icon={Undo2}
            disabled={!canUndo}
            onClick={() => editor.chain().focus().undo().run()}
          />
          <ToolButton
            label="Redo"
            icon={Redo2}
            disabled={!canRedo}
            onClick={() => editor.chain().focus().redo().run()}
          />
        </>
      )}
    </Toolbar.Root>
  )
}

export interface RichTextEditorProps {
  /** Stored text: plain, or HTML from this editor. See lib/rich-text.ts. */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  /** For answers: one line, with only x², x₂ and formulas. */
  singleLine?: boolean
  disabled?: boolean
  /** Only needed outside a `Field`. */
  "aria-label"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
  id?: string
  className?: string
}

/** Text box with formatting and formulas. Show the result with `RichText`. */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "",
  singleLine = false,
  disabled = false,
  className,
  ...props
}: RichTextEditorProps) {
  const { id, ...aria } = useFieldControl(props)
  /** The formula being written, and its place if it is already in the text. */
  const [formula, setFormula] = React.useState<{
    latex: string
    at?: number
  } | null>(null)
  const written = React.useRef(value)
  const root = React.useRef<HTMLDivElement>(null)

  // On phones a one-line box makes room for its buttons. It keeps that until
  // people go to another text box: closing sooner would move the page under
  // the finger, and the tap would miss.
  const [used, setUsed] = React.useState(false)
  React.useEffect(() => {
    if (!used) return
    const onFocus = ({ target }: FocusEvent) => {
      const other = target as HTMLElement
      if (
        other.matches("input, textarea, [contenteditable]") &&
        !root.current?.contains(other)
      )
        setUsed(false)
    }
    document.addEventListener("focusin", onFocus)
    return () => document.removeEventListener("focusin", onFocus)
  }, [used])

  const editor = useEditor({
    extensions: [
      ...(singleLine ? SINGLE_LINE : MULTI_LINE),
      Subscript,
      Superscript,
      Formula,
      Placeholder.configure({ placeholder }),
    ],
    content: toEditorHtml(value),
    editable: !disabled,
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": String(!singleLine),
        ...(id && { id, "aria-labelledby": `${id}-label` }),
        ...Object.fromEntries(
          Object.entries(aria)
            .filter(([, v]) => v != null)
            .map(([k, v]) => [k, String(v)])
        ),
        class: cn(
          "rich-text min-w-0 flex-1 px-3 py-2 outline-none",
          singleLine ? "py-1.5 pointer-coarse:py-2.5" : "min-h-20"
        ),
      },
      // Unhandled, so it closes the dialog around it like in any other field.
      handleDOMEvents: { keydown: (_view, event) => event.key === "Escape" },
      handleClickOn: (view, _pos, node, at) => {
        if (node.type.name !== "formula" || !view.editable) return false
        setFormula({ latex: node.attrs.latex, at })
        return true
      },
      handleKeyDown: (_view, event) => {
        if (event.key !== "Enter") return false
        if (editor?.isActive("formula")) openFormula()
        else if (!singleLine) return false
        // In a one-line box Enter does nothing, like in any other form here.
        event.preventDefault()
        return true
      },
    },
    onUpdate: ({ editor }) => {
      written.current = fromEditor(editor.getJSON(), editor.getHTML())
      onChange(written.current)
    },
  })

  // The form was filled in or reset from outside.
  React.useEffect(() => {
    if (!editor || value === written.current) return
    written.current = value
    editor.commands.setContent(toEditorHtml(value), { emitUpdate: false })
  }, [editor, value])

  const openFormula = () => {
    const selected = editor.isActive("formula")
    setFormula({
      latex: selected ? editor.getAttributes("formula").latex : "",
      at: selected ? editor.state.selection.from : undefined,
    })
  }

  const saveFormula = (latex: string) => {
    const { from, to } = editor.state.selection
    const at = formula?.at
    const range = at == null ? { from, to } : { from: at, to: at + 1 }
    setFormula(null)
    if (latex)
      editor
        .chain()
        .insertContentAt(range, { type: "formula", attrs: { latex } })
        .focus()
        .run()
    else if (at != null) editor.chain().deleteRange(range).focus().run()
  }

  return (
    <div
      ref={root}
      data-slot="rich-text-editor"
      data-used={used || undefined}
      onFocus={() => setUsed(true)}
      // Selecting text must not drag the sheet it is in.
      data-base-ui-swipe-ignore=""
      aria-disabled={disabled || undefined}
      className={cn(
        controlClass,
        "group/editor flex",
        "focus-within:border-ring focus-within:outline-3 focus-within:outline-ring/20",
        "has-aria-invalid:border-destructive has-aria-invalid:focus-within:outline-destructive/20",
        "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
        singleLine ? "min-h-9 max-sm:flex-col" : "flex-col",
        className
      )}
    >
      <EditorContent editor={editor} className="flex min-w-0 flex-1" />
      {!disabled && (
        <Tools
          editor={editor}
          singleLine={singleLine}
          onFormula={openFormula}
        />
      )}
      {formula && (
        <React.Suspense fallback={null}>
          <FormulaDialog
            latex={formula.latex}
            onSave={saveFormula}
            onClose={() => setFormula(null)}
          />
        </React.Suspense>
      )}
    </div>
  )
}

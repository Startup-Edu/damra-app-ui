import type { ReactNode } from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldSet } from "@/components/ui/field"
import { RadioGroup } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import {
  usePreferencesStore,
  type InterfaceFont,
  type Radius,
} from "@/store/usePreferencesStore"

const FONTS: { value: InterfaceFont; label: string }[] = [
  { value: "inter", label: "Inter Khmer" },
  { value: "google-sans", label: "Google Sans" },
]

const CORNERS: { value: Radius; label: string }[] = [
  { value: "none", label: "Sharp" },
  { value: "sm", label: "Small" },
  { value: "default", label: "Default" },
  { value: "lg", label: "Round" },
]

/** A radio button that looks like a tile: the sample shows what you get. */
function ChoiceTile({
  value,
  label,
  children,
}: {
  value: string
  label: string
  children: ReactNode
}) {
  return (
    <RadioGroupPrimitive.Item
      value={value}
      className="flex min-w-0 flex-col items-center gap-2 rounded-md border border-border px-2 py-3 text-sm transition-colors duration-120 not-data-checked:hover:bg-accent data-checked:border-primary data-checked:bg-primary-soft data-checked:font-medium forced-colors:data-checked:outline-2"
    >
      {children}
      {label}
    </RadioGroupPrimitive.Item>
  )
}

export function AppearanceCard() {
  const {
    font,
    radius,
    animateSidebarIcons,
    animateBodyIcons,
    setFont,
    setRadius,
    setAnimateSidebarIcons,
    setAnimateBodyIcons,
  } = usePreferencesStore()

  return (
    <Card>
      <CardContent className="space-y-6">
        <Field label="Interface font" hint="Used for all text, Khmer included.">
          <RadioGroup
            value={font}
            onValueChange={(value) => setFont(value as InterfaceFont)}
            className="grid grid-cols-2 gap-2 space-y-0"
          >
            {FONTS.map((option) => (
              <ChoiceTile key={option.value} {...option}>
                <span
                  aria-hidden
                  data-font={option.value}
                  className="font-sans text-xl font-medium"
                >
                  Aa កខគឃង
                </span>
              </ChoiceTile>
            ))}
          </RadioGroup>
        </Field>
        <Field
          label="Corner style"
          hint="Sets how rounded buttons, inputs, cards and dialogs are."
        >
          <RadioGroup
            value={radius}
            onValueChange={(value) => setRadius(value as Radius)}
            className="grid grid-cols-2 gap-2 space-y-0 sm:grid-cols-4"
          >
            {CORNERS.map((option) => (
              <ChoiceTile key={option.value} {...option}>
                <span
                  aria-hidden
                  data-radius={option.value}
                  className="size-10 rounded-lg border-2 border-input bg-card"
                />
              </ChoiceTile>
            ))}
          </RadioGroup>
        </Field>
        <FieldSet
          legend="Animated icons"
          description="Icons move when you point at them."
        >
          <div className="space-y-2">
            <Field
              label="Sidebar"
              hint="The menu on the left."
              orientation="horizontal"
            >
              <Switch
                checked={animateSidebarIcons}
                onCheckedChange={setAnimateSidebarIcons}
              />
            </Field>
            <Field
              label="Body"
              hint="Buttons, menus and windows."
              orientation="horizontal"
            >
              <Switch
                checked={animateBodyIcons}
                onCheckedChange={setAnimateBodyIcons}
              />
            </Field>
          </div>
        </FieldSet>
      </CardContent>
    </Card>
  )
}

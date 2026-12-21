import { create } from "zustand"
import { persist } from "zustand/middleware"

/** What each value means is in styles/overrides.css. */
export type InterfaceFont = "inter" | "google-sans"
export type Radius = "none" | "sm" | "default" | "lg"
/** Which of a question's two texts the question lists show. */
export type QuestionLanguage = "en" | "kh"

interface PreferencesState {
  font: InterfaceFont
  radius: Radius
  questionLanguage: QuestionLanguage
  /** Icons move when pointed at (styles/icon-motion.css). */
  animateSidebarIcons: boolean
  animateBodyIcons: boolean
  setFont: (font: InterfaceFont) => void
  setRadius: (radius: Radius) => void
  setQuestionLanguage: (language: QuestionLanguage) => void
  setAnimateSidebarIcons: (on: boolean) => void
  setAnimateBodyIcons: (on: boolean) => void
}

/** Kept in this browser only, for whoever uses it: logging out doesn't reset it. */
export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      font: "inter",
      radius: "default",
      questionLanguage: "en",
      animateSidebarIcons: false,
      animateBodyIcons: false,
      setFont: (font) => set({ font }),
      setRadius: (radius) => set({ radius }),
      setQuestionLanguage: (questionLanguage) => set({ questionLanguage }),
      setAnimateSidebarIcons: (animateSidebarIcons) =>
        set({ animateSidebarIcons }),
      setAnimateBodyIcons: (animateBodyIcons) => set({ animateBodyIcons }),
    }),
    { name: "damra-preferences" }
  )
)

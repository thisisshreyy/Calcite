/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { Capacitor } from "@capacitor/core"
import { StatusBar, Style } from "@capacitor/status-bar"

export type ThemeMode = "system" | "dark" | "light"
export type ResolvedTheme = "dark" | "light"

export type AccentPreset = {
  id: string
  name: string
  hex: string
}

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: "amethyst", name: "Amethyst", hex: "#9B6CFF" },
  { id: "indigo", name: "Indigo", hex: "#6366F1" },
  { id: "cobalt", name: "Cobalt", hex: "#3B82F6" },
  { id: "cyan", name: "Cyan", hex: "#06B6D4" },
  { id: "emerald", name: "Emerald", hex: "#10B981" },
  { id: "amber", name: "Amber", hex: "#F59E0B" },
  { id: "rose", name: "Rose", hex: "#F43F5E" },
  { id: "fuchsia", name: "Orchid", hex: "#D946EF" },
]

export const DEFAULT_THEME_MODE: ThemeMode = "system"
export const DEFAULT_ACCENT_COLOR = "#9B6CFF"

const THEME_MODE_KEY = "calcite_theme_mode"
const ACCENT_COLOR_KEY = "calcite_accent_color"

function normalizeHex(hex: string): string {
  const cleaned = hex.trim()
  if (/^#[0-9a-fA-F]{6}$/.test(cleaned)) {
    return cleaned.toUpperCase()
  }
  return DEFAULT_ACCENT_COLOR
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = normalizeHex(hex).slice(1)
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  }
}

function isLightColor(hex: string): boolean {
  const { r, g, b } = hexToRgb(hex)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.62
}

type ThemeContextValue = {
  mode: ThemeMode
  resolvedTheme: ResolvedTheme
  accentColor: string
  setMode: (mode: ThemeMode) => void
  setAccentColor: (hex: string) => void
  resetTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_MODE_KEY)
    if (saved === "system" || saved === "dark" || saved === "light") {
      return saved
    }
    return DEFAULT_THEME_MODE
  })

  const [accentColor, setAccentColorState] = useState<string>(() => {
    const saved = localStorage.getItem(ACCENT_COLOR_KEY)
    return saved ? normalizeHex(saved) : DEFAULT_ACCENT_COLOR
  })

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return true
    return window.matchMedia("(prefers-color-scheme: dark)").matches
  })

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const listener = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches)
    }
    media.addEventListener("change", listener)
    return () => media.removeEventListener("change", listener)
  }, [])

  const resolvedTheme: ResolvedTheme = useMemo(() => {
    if (mode === "system") {
      return systemPrefersDark ? "dark" : "light"
    }
    return mode
  }, [mode, systemPrefersDark])

  useEffect(() => {
    const root = document.documentElement
    const { r, g, b } = hexToRgb(accentColor)
    const contrast = isLightColor(accentColor) ? "#0B0812" : "#FFFFFF"

    root.setAttribute("data-theme", resolvedTheme)
    root.style.colorScheme = resolvedTheme
    root.style.setProperty("--calcite-accent", accentColor)
    root.style.setProperty("--calcite-accent-rgb", `${r}, ${g}, ${b}`)
    root.style.setProperty("--calcite-accent-contrast", contrast)
    root.style.setProperty(
      "--calcite-accent-soft",
      resolvedTheme === "dark"
        ? `color-mix(in srgb, ${accentColor} 68%, white)`
        : `color-mix(in srgb, ${accentColor} 84%, black)`,
    )

    const themeMeta = document.querySelector('meta[name="theme-color"]')
    const bgHex = resolvedTheme === "dark" ? "#07050B" : "#F6F4FB"
    if (themeMeta) {
      themeMeta.setAttribute("content", bgHex)
    }

    if (Capacitor.isNativePlatform()) {
      StatusBar.setBackgroundColor({ color: bgHex }).catch(() => {})
      StatusBar.setStyle({
        style: resolvedTheme === "dark" ? Style.Dark : Style.Light,
      }).catch(() => {})
    }
  }, [resolvedTheme, accentColor])

  const setMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode)
    localStorage.setItem(THEME_MODE_KEY, nextMode)
  }, [])

  const setAccentColor = useCallback((hex: string) => {
    const normalized = normalizeHex(hex)
    setAccentColorState(normalized)
    localStorage.setItem(ACCENT_COLOR_KEY, normalized)
  }, [])

  const resetTheme = useCallback(() => {
    setModeState(DEFAULT_THEME_MODE)
    setAccentColorState(DEFAULT_ACCENT_COLOR)
    localStorage.setItem(THEME_MODE_KEY, DEFAULT_THEME_MODE)
    localStorage.setItem(ACCENT_COLOR_KEY, DEFAULT_ACCENT_COLOR)
  }, [])

  return (
    <ThemeContext.Provider
      value={{
        mode,
        resolvedTheme,
        accentColor,
        setMode,
        setAccentColor,
        resetTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error("useTheme must be used inside ThemeProvider")
  }
  return ctx
}

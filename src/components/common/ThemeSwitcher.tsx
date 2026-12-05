import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  Check,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Sun,
} from "lucide-react"

import {
  ACCENT_PRESETS,
  useTheme,
  type ThemeMode,
} from "@/state/ThemeContext"

function mixHex(hexA: string, hexB: string, weightA: number): string {
  const parse = (h: string) => {
    const clean = h.replace("#", "")
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ]
  }
  const [r1, g1, b1] = parse(hexA)
  const [r2, g2, b2] = parse(hexB)
  const r = Math.round(r1 * weightA + r2 * (1 - weightA))
  const g = Math.round(g1 * weightA + g2 * (1 - weightA))
  const b = Math.round(b1 * weightA + b2 * (1 - weightA))
  const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0")
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
}

export function ThemeSwitcher() {
  const { mode, resolvedTheme, accentColor, setMode, setAccentColor, resetTheme } =
    useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  // Generate 5 tonal shades from the current accent color
  const shadeVariants = useMemo(() => {
    return [
      { label: "Mist", hex: mixHex(accentColor, "#FFFFFF", 0.55) },
      { label: "Soft", hex: mixHex(accentColor, "#FFFFFF", 0.78) },
      { label: "Pure", hex: accentColor },
      { label: "Deep", hex: mixHex(accentColor, "#000000", 0.8) },
      { label: "Rich", hex: mixHex(accentColor, "#000000", 0.62) },
    ]
  }, [accentColor])

  const modeOptions: { id: ThemeMode; label: string; Icon: typeof Sun; hint?: string }[] = [
    { id: "system", label: "System", Icon: Monitor, hint: "Default" },
    { id: "light", label: "Light", Icon: Sun },
    { id: "dark", label: "Dark", Icon: Moon },
  ]

  return (
    <div ref={containerRef} className="relative">
      {/* Single icon-only button (no text beside it) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Themes"
        aria-expanded={isOpen}
        title="Themes"
        className={`relative flex h-8 w-8 items-center justify-center rounded-full border transition ${
          isOpen
            ? "border-[#9B6CFF] bg-[#21172F] text-[#F4F0FF]"
            : "border-white/[0.08] bg-[#130E1C] text-[#9A91AA] hover:border-[#9B6CFF]/50 hover:text-[#F4F0FF]"
        }`}
      >
        <Palette size={15} />
        <span
          aria-hidden="true"
          className="absolute right-0.5 bottom-0.5 h-2 w-2 rounded-full border border-[#09060E]"
          style={{ backgroundColor: accentColor }}
        />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 450, damping: 32 }}
            className="calcite-card absolute right-0 mt-2 w-72 origin-top-right rounded-2xl p-4 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#F4F0FF]">
                  Themes
                </span>
                <span className="rounded-md border border-[#9B6CFF]/30 bg-[#9B6CFF]/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#C7A6FF]">
                  Trial
                </span>
              </div>
              <button
                type="button"
                onClick={resetTheme}
                title="Reset to System default"
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] text-[#777080] transition hover:bg-[#1C1628] hover:text-[#F4F0FF]"
              >
                <RotateCcw size={10} />
                <span>Reset</span>
              </button>
            </div>

            {/* Theme Mode Selector: System / Light / Dark */}
            <div className="mt-3">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#777080]">
                Appearance ({mode === "system" ? `Auto · ${resolvedTheme}` : mode})
              </p>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/[0.08] bg-[#0B0812]/80 p-1">
                {modeOptions.map(({ id, label, Icon, hint }) => {
                  const active = mode === id
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMode(id)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-medium transition ${
                        active
                          ? "bg-[#9B6CFF] text-[#0B0812] shadow"
                          : "text-[#9A91AA] hover:text-[#F4F0FF]"
                      }`}
                    >
                      <Icon size={14} />
                      <span>{label}</span>
                      {hint && (
                        <span
                          className={`text-[8px] leading-none ${
                            active ? "opacity-80" : "text-[#6F687A]"
                          }`}
                        >
                          {hint}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Color Palette Swatches */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#777080]">
                  Color Palette
                </p>
                <span className="font-mono text-[10px] text-[#9A91AA]">
                  {accentColor}
                </span>
              </div>

              <div className="grid grid-cols-8 gap-1.5">
                {ACCENT_PRESETS.map((preset) => {
                  const selected =
                    accentColor.toUpperCase() === preset.hex.toUpperCase()
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setAccentColor(preset.hex)}
                      title={preset.name}
                      aria-label={`Select ${preset.name} color`}
                      className={`flex h-6 w-6 items-center justify-center rounded-full border transition hover:scale-110 ${
                        selected
                          ? "border-white ring-2 ring-[#9B6CFF]/50"
                          : "border-white/20"
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    >
                      {selected && (
                        <Check size={12} strokeWidth={3} className="text-white drop-shadow" />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Shade Selector + Custom Spectrum Picker */}
            <div className="mt-3.5 border-t border-white/[0.08] pt-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#777080]">
                  Shade & Custom Tone
                </p>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1C1628] px-2 py-1 text-[10px] font-medium text-[#F4F0FF] transition hover:border-[#9B6CFF]">
                  <span
                    className="h-3 w-3 rounded-full border border-white/30"
                    style={{ backgroundColor: accentColor }}
                  />
                  <span>Pick Color</span>
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="sr-only"
                    aria-label="Pick custom color shade"
                  />
                </label>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {shadeVariants.map((shade) => {
                  const active = shade.hex === accentColor
                  return (
                    <button
                      key={shade.label}
                      type="button"
                      onClick={() => setAccentColor(shade.hex)}
                      title={`${shade.label} (${shade.hex})`}
                      className={`group flex flex-col items-center gap-1 rounded-lg border p-1 transition ${
                        active
                          ? "border-[#9B6CFF] bg-[#21172F]"
                          : "border-transparent hover:border-white/[0.1]"
                      }`}
                    >
                      <span
                        className="h-4 w-full rounded"
                        style={{ backgroundColor: shade.hex }}
                      />
                      <span className="text-[9px] text-[#9A91AA]">
                        {shade.label}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

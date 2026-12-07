import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ChevronUp, Monitor, Moon, Palette, RotateCcw, Sun } from "lucide-react"

import {
  DEFAULT_ACCENT_COLOR,
  useTheme,
  type ThemeMode,
} from "@/state/ThemeContext"

type Hsl = {
  h: number // 0..360
  s: number // 0..100
  l: number // 0..100
}

function hslToHex({ h, s, l }: Hsl): string {
  const sn = Math.max(0, Math.min(100, s)) / 100
  const ln = Math.max(0, Math.min(100, l)) / 100
  const c = (1 - Math.abs(2 * ln - 1)) * sn
  const hh = (((h % 360) + 360) % 360) / 60
  const x = c * (1 - Math.abs((hh % 2) - 1))
  const m = ln - c / 2

  let r1: number
  let g1: number
  let b1: number

  if (hh < 1) [r1, g1, b1] = [c, x, 0]
  else if (hh < 2) [r1, g1, b1] = [x, c, 0]
  else if (hh < 3) [r1, g1, b1] = [0, c, x]
  else if (hh < 4) [r1, g1, b1] = [0, x, c]
  else if (hh < 5) [r1, g1, b1] = [x, 0, c]
  else [r1, g1, b1] = [c, 0, x]

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0")

  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`.toUpperCase()
}

function hexToHsl(hex: string): Hsl {
  const clean = hex.replace("#", "")
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  const l = (max + min) / 2

  let h = 0
  let s = 0
  if (d !== 0) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

const MIN_LIGHTNESS = 16
const MAX_LIGHTNESS = 92

export function ThemeSwitcher() {
  const { mode, resolvedTheme, accentColor, setMode, setAccentColor, resetTheme } =
    useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [hsl, setHsl] = useState<Hsl>(() => hexToHsl(accentColor))

  const containerRef = useRef<HTMLDivElement>(null)
  const paletteRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)
  const wasExpandedOnDownRef = useRef(false)
  const hasMovedRef = useRef(false)
  const startPosRef = useRef({ x: 0, y: 0 })

  const closeMenu = () => {
    setIsOpen(false)
    setIsExpanded(false)
  }

  // Close on outside click or Escape
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeMenu()
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  const updateFromPointer = (
    clientX: number,
    clientY: number,
    allowVertical: boolean,
  ) => {
    const el = paletteRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))

    const nextH = Math.round(x * 359)
    const nextL = allowVertical
      ? Math.round(MAX_LIGHTNESS - y * (MAX_LIGHTNESS - MIN_LIGHTNESS))
      : hsl.l
    const nextHsl: Hsl = {
      h: nextH,
      s: 92,
      l: nextL,
    }
    setHsl(nextHsl)
    setAccentColor(hslToHex(nextHsl))
  }

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const wasAlreadyExpanded = isExpanded
    wasExpandedOnDownRef.current = wasAlreadyExpanded
    hasMovedRef.current = false
    startPosRef.current = { x: e.clientX, y: e.clientY }
    draggingRef.current = true

    if (!wasAlreadyExpanded) {
      setIsExpanded(true)
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    // On the initial tap that expands the bar, only update hue so lightness doesn't jump;
    // once expanded, track both X (hue) and Y (shade) seamlessly.
    updateFromPointer(e.clientX, e.clientY, wasAlreadyExpanded)
  }

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    const dx = Math.abs(e.clientX - startPosRef.current.x)
    const dy = Math.abs(e.clientY - startPosRef.current.y)
    if (dx > 4 || dy > 4) {
      hasMovedRef.current = true
    }
    updateFromPointer(e.clientX, e.clientY, isExpanded)
  }

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const wasDragging = draggingRef.current
    draggingRef.current = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    if (wasDragging && (wasExpandedOnDownRef.current || hasMovedRef.current)) {
      setIsExpanded(false)
    }
  }

  const handlePointerLeave = () => {
    if (!draggingRef.current && isExpanded) {
      setIsExpanded(false)
    }
  }

  const handleReset = () => {
    resetTheme()
    setHsl(hexToHsl(DEFAULT_ACCENT_COLOR))
  }

  const pureHueColor = hslToHex({ h: hsl.h, s: 95, l: 55 })

  const shadePresets = useMemo(
    () =>
      [
        { label: "Mist", l: 86 },
        { label: "Soft", l: 72 },
        { label: "Pure", l: 56 },
        { label: "Deep", l: 42 },
        { label: "Rich", l: 28 },
      ].map((tone) => {
        const nextHsl: Hsl = { h: hsl.h, s: 92, l: tone.l }
        return { ...tone, hsl: nextHsl, hex: hslToHex(nextHsl) }
      }),
    [hsl.h],
  )

  const clampedLightness = Math.max(
    MIN_LIGHTNESS,
    Math.min(MAX_LIGHTNESS, hsl.l),
  )
  const thumbTopPercent =
    ((MAX_LIGHTNESS - clampedLightness) / (MAX_LIGHTNESS - MIN_LIGHTNESS)) * 100

  const modeOptions: {
    id: ThemeMode
    label: string
    Icon: typeof Sun
    hint?: string
  }[] = [
    { id: "system", label: "System", Icon: Monitor, hint: "Default" },
    { id: "light", label: "Light", Icon: Sun },
    { id: "dark", label: "Dark", Icon: Moon },
  ]

  return (
    <div ref={containerRef} className="relative">
      {/* Single icon-only button (no text beside it) */}
      <button
        type="button"
        onClick={() => (isOpen ? closeMenu() : setIsOpen(true))}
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
                onClick={handleReset}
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

            {/* Single Unified Color Bar that Expands Into the Full Gradient Palette */}
            <div className="mt-4 border-t border-white/[0.08] pt-3">
              <div className="mb-2.5 flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#777080]">
                  Color Palette
                </p>
                <div className="flex items-center gap-1.5">
                  {isExpanded && (
                    <button
                      type="button"
                      onClick={() => setIsExpanded(false)}
                      title="Collapse color palette"
                      className="inline-flex items-center gap-0.5 rounded-md border border-white/[0.08] bg-[#1C1628] px-1.5 py-0.5 text-[9px] text-[#9A91AA] transition hover:text-[#F4F0FF]"
                    >
                      <ChevronUp size={10} />
                      <span>Collapse</span>
                    </button>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#0B0812]/60 px-2 py-0.5 font-mono text-[10px] text-[#F4F0FF]">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/25"
                      style={{ backgroundColor: accentColor }}
                    />
                    {accentColor}
                  </span>
                </div>
              </div>

              {/* Morphing Bar -> 2D Rainbow & Shade Gradient Palette */}
              <motion.div
                ref={paletteRef}
                role="slider"
                aria-label="Color and shade gradient palette"
                aria-valuetext={accentColor}
                tabIndex={0}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={handlePointerLeave}
                animate={{
                  height: isExpanded ? 128 : 18,
                  borderRadius: isExpanded ? 12 : 9999,
                }}
                transition={{ type: "spring", stiffness: 360, damping: 30 }}
                className={`relative w-full touch-none select-none border border-white/15 shadow-inner ${
                  isExpanded ? "cursor-crosshair" : "cursor-pointer"
                }`}
                style={{
                  background:
                    "linear-gradient(to right, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)",
                }}
              >
                {/* Vertical Lightness / Shade Overlay (fades in smoothly as bar expands) */}
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                  style={{
                    borderRadius: "inherit",
                    opacity: isExpanded ? 1 : 0,
                    background:
                      "linear-gradient(to bottom, rgba(255,255,255,0.88) 0%, rgba(255,255,255,0) 48%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.88) 100%)",
                  }}
                />

                {/* Active Position Thumb */}
                <div
                  className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.45),0_2px_6px_rgba(0,0,0,0.65)]"
                  style={{
                    left: `${(hsl.h / 359) * 100}%`,
                    top: isExpanded ? `${thumbTopPercent}%` : "50%",
                    backgroundColor: isExpanded ? accentColor : pureHueColor,
                  }}
                />
              </motion.div>

              {/* Quick Tone Presets (Mist / Soft / Pure / Deep / Rich) */}
              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {shadePresets.map((tone) => {
                  const active = tone.hex === accentColor
                  return (
                    <button
                      key={tone.label}
                      type="button"
                      onClick={() => {
                        setHsl(tone.hsl)
                        setAccentColor(tone.hex)
                      }}
                      title={`${tone.label} (${tone.hex})`}
                      className={`flex flex-col items-center gap-1 rounded-lg border p-1 transition ${
                        active
                          ? "border-[#9B6CFF] bg-[#21172F]"
                          : "border-transparent hover:border-white/[0.1]"
                      }`}
                    >
                      <span
                        className="h-3.5 w-full rounded"
                        style={{ backgroundColor: tone.hex }}
                      />
                      <span className="text-[9px] text-[#9A91AA]">
                        {tone.label}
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

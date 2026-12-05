import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Monitor, Moon, Palette, RotateCcw, Sun } from "lucide-react"

import {
  DEFAULT_ACCENT_COLOR,
  useTheme,
  type ThemeMode,
} from "@/state/ThemeContext"

type Hsv = {
  h: number // 0..360
  s: number // 0..100
  v: number // 0..100
}

function hsvToHex({ h, s, v }: Hsv): string {
  const sn = Math.max(0, Math.min(100, s)) / 100
  const vn = Math.max(0, Math.min(100, v)) / 100
  const c = vn * sn
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = vn - c

  const hh = ((h % 360) + 360) % 360
  let r1: number
  let g1: number
  let b1: number

  if (hh < 60) [r1, g1, b1] = [c, x, 0]
  else if (hh < 120) [r1, g1, b1] = [x, c, 0]
  else if (hh < 180) [r1, g1, b1] = [0, c, x]
  else if (hh < 240) [r1, g1, b1] = [0, x, c]
  else if (hh < 300) [r1, g1, b1] = [x, 0, c]
  else [r1, g1, b1] = [c, 0, x]

  const toHex = (n: number) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0")

  return `#${toHex(r1)}${toHex(g1)}${toHex(b1)}`.toUpperCase()
}

function hexToHsv(hex: string): Hsv {
  const clean = hex.replace("#", "")
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min

  let h = 0
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }

  const s = max === 0 ? 0 : (d / max) * 100
  const v = max * 100

  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) }
}

export function ThemeSwitcher() {
  const { mode, resolvedTheme, accentColor, setMode, setAccentColor, resetTheme } =
    useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const [hsv, setHsv] = useState<Hsv>(() => hexToHsv(accentColor))

  const containerRef = useRef<HTMLDivElement>(null)
  const shadePadRef = useRef<HTMLDivElement>(null)
  const hueBarRef = useRef<HTMLDivElement>(null)
  const draggingPadRef = useRef(false)
  const draggingHueRef = useRef(false)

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

  const updateShadeFromPointer = (clientX: number, clientY: number) => {
    const el = shadePadRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    const nextHsv: Hsv = {
      h: hsv.h,
      s: Math.round(x * 100),
      v: Math.round((1 - y) * 100),
    }
    setHsv(nextHsv)
    setAccentColor(hsvToHex(nextHsv))
  }

  const updateHueFromPointer = (clientX: number) => {
    const el = hueBarRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    const nextHsv: Hsv = {
      h: Math.round(x * 359),
      s: hsv.s,
      v: hsv.v,
    }
    setHsv(nextHsv)
    setAccentColor(hsvToHex(nextHsv))
  }

  const handlePadPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingPadRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateShadeFromPointer(e.clientX, e.clientY)
  }

  const handlePadPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingPadRef.current) return
    updateShadeFromPointer(e.clientX, e.clientY)
  }

  const handlePadPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingPadRef.current = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleHuePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingHueRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateHueFromPointer(e.clientX)
  }

  const handleHuePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingHueRef.current) return
    updateHueFromPointer(e.clientX)
  }

  const handleHuePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingHueRef.current = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleReset = () => {
    resetTheme()
    setHsv(hexToHsv(DEFAULT_ACCENT_COLOR))
  }

  const pureHueColor = hsvToHex({ h: hsv.h, s: 100, v: 100 })

  const shadePresets = useMemo(
    () => [
      { label: "Mist", s: 32, v: 98 },
      { label: "Soft", s: 56, v: 96 },
      { label: "Pure", s: 82, v: 94 },
      { label: "Deep", s: 88, v: 76 },
      { label: "Rich", s: 92, v: 56 },
    ].map((tone) => {
      const nextHsv = { h: hsv.h, s: tone.s, v: tone.v }
      return { ...tone, hsv: nextHsv, hex: hsvToHex(nextHsv) }
    }),
    [hsv.h],
  )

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

            {/* Sliding Gradient Color & Shade Palette */}
            <div className="mt-4 border-t border-white/[0.08] pt-3">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#777080]">
                  Color & Shade Palette
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.08] bg-[#0B0812]/60 px-2 py-0.5 font-mono text-[10px] text-[#F4F0FF]">
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/25"
                    style={{ backgroundColor: accentColor }}
                  />
                  {accentColor}
                </span>
              </div>

              {/* 2D Saturation / Brightness Gradient Pad */}
              <div
                ref={shadePadRef}
                role="slider"
                aria-label="Select color shade"
                aria-valuetext={`${accentColor}`}
                tabIndex={0}
                onPointerDown={handlePadPointerDown}
                onPointerMove={handlePadPointerMove}
                onPointerUp={handlePadPointerUp}
                onPointerCancel={handlePadPointerUp}
                className="relative h-28 w-full cursor-crosshair touch-none select-none overflow-hidden rounded-xl border border-white/15 shadow-inner"
                style={{ backgroundColor: pureHueColor }}
              >
                {/* White horizontal fade */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to right, #FFFFFF 0%, rgba(255,255,255,0) 100%)",
                  }}
                />
                {/* Black vertical fade */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to top, #000000 0%, rgba(0,0,0,0) 100%)",
                  }}
                />
                {/* Draggable Shade Handle */}
                <div
                  className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.45),0_2px_6px_rgba(0,0,0,0.6)]"
                  style={{
                    left: `${hsv.s}%`,
                    top: `${100 - hsv.v}%`,
                    backgroundColor: accentColor,
                  }}
                />
              </div>

              {/* Continuous Sliding Rainbow Hue Bar */}
              <div className="mt-3">
                <div
                  ref={hueBarRef}
                  role="slider"
                  aria-label="Slide to choose color hue"
                  aria-valuemin={0}
                  aria-valuemax={359}
                  aria-valuenow={hsv.h}
                  tabIndex={0}
                  onPointerDown={handleHuePointerDown}
                  onPointerMove={handleHuePointerMove}
                  onPointerUp={handleHuePointerUp}
                  onPointerCancel={handleHuePointerUp}
                  className="relative h-4 w-full cursor-pointer touch-none select-none rounded-full border border-white/15 shadow-inner"
                  style={{
                    background:
                      "linear-gradient(to right, #FF0000 0%, #FFFF00 17%, #00FF00 33%, #00FFFF 50%, #0000FF 67%, #FF00FF 83%, #FF0000 100%)",
                  }}
                >
                  <div
                    className="pointer-events-none absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.45),0_2px_6px_rgba(0,0,0,0.6)]"
                    style={{
                      left: `${(hsv.h / 359) * 100}%`,
                      backgroundColor: pureHueColor,
                    }}
                  />
                </div>
              </div>

              {/* Quick Tone Presets (Mist / Soft / Pure / Deep / Rich) */}
              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {shadePresets.map((tone) => {
                  const active = tone.hex === accentColor
                  return (
                    <button
                      key={tone.label}
                      type="button"
                      onClick={() => {
                        setHsv(tone.hsv)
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

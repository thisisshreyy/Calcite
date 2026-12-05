import { useId } from "react"
import { useTheme } from "@/state/ThemeContext"

type CalciteLogoProps = {
  size?: number
  className?: string
  showWordmark?: boolean
  showBadge?: boolean
}

export function CalciteLogo({
  size = 38,
  className = "",
  showWordmark = false,
  showBadge = false,
}: CalciteLogoProps) {
  const uid = useId().replace(/:/g, "")
  const { resolvedTheme } = useTheme()
  const isLight = resolvedTheme === "light"

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className="relative flex shrink-0 items-center justify-center rounded-xl shadow-[0_0_24px_rgba(155,108,255,0.28)]"
        style={{ width: size, height: size }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          fill="none"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1B122E" />
              <stop offset="100%" stopColor="#090610" />
            </linearGradient>
            <linearGradient id={`${uid}-top`} x1="32" y1="8" x2="32" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EDE5FF" />
              <stop offset="100%" stopColor="#9B6CFF" />
            </linearGradient>
            <linearGradient id={`${uid}-left`} x1="12" y1="22" x2="32" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7C4DFF" />
              <stop offset="100%" stopColor="#3E1F82" />
            </linearGradient>
            <linearGradient id={`${uid}-right`} x1="52" y1="22" x2="32" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#67E8F9" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#5B21B6" />
            </linearGradient>
            <linearGradient id={`${uid}-core`} x1="32" y1="18" x2="32" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#C4B5FD" stopOpacity="0.32" />
            </linearGradient>
          </defs>

          <rect
            x="2"
            y="2"
            width="60"
            height="60"
            rx="16"
            fill={`url(#${uid}-bg)`}
            stroke="#9B6CFF"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />

          <polygon points="32,9 51,23 43,49 32,55 21,49 13,23" fill="#2A194B" />
          <polygon points="32,9 51,23 32,30 13,23" fill={`url(#${uid}-top)`} />
          <polygon points="13,23 32,30 32,55 21,49" fill={`url(#${uid}-left)`} />
          <polygon points="51,23 43,49 32,55 32,30" fill={`url(#${uid}-right)`} />
          <polygon points="32,16 42,25 32,42 22,25" fill={`url(#${uid}-core)`} />
          <path
            d="M32 9V55M13 23L32 30L51 23M21 49L32 42L43 49"
            stroke="#F4F0FF"
            strokeOpacity="0.45"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex items-center gap-2">
          <span
            className={`bg-clip-text text-lg font-bold tracking-[0.14em] text-transparent ${
              isLight
                ? "bg-gradient-to-r from-[#1A132B] via-[#3B2667] to-[#6B46C1]"
                : "bg-gradient-to-r from-[#F8F5FF] via-[#E5DAFF] to-[#B794FF]"
            }`}
          >
            CALCITE
          </span>
          {showBadge && (
            <span className="rounded-md border border-[#9B6CFF]/30 bg-[#9B6CFF]/12 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-[#C7A6FF]">
              2.0
            </span>
          )}
        </div>
      )}
    </div>
  )
}

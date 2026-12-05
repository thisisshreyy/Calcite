import {
  Check,
  CloudOff,
  Loader2,
  Pause,
  Play,
  Search,
  Timer,
} from "lucide-react"
import { Link, useLocation } from "react-router-dom"

import { CalciteLogo } from "@/components/common/CalciteLogo"
import { ThemeSwitcher } from "@/components/common/ThemeSwitcher"
import { useAuth } from "@/state/AuthContext"
import { FOCUS_DURATIONS, FOCUS_LABELS, useFocus } from "@/state/FocusContext"

function getPageTitle(pathname: string): string {
  if (pathname === "/") return "Dashboard"
  if (pathname === "/today") return "Today's Focus"
  if (pathname === "/analytics") return "Analytics"
  if (pathname.startsWith("/tasks/")) {
    const slug = pathname.replace("/tasks/", "")
    return `Tasks / ${slug.charAt(0).toUpperCase() + slug.slice(1)}`
  }
  if (pathname === "/notes") return "Notes"
  if (pathname === "/expenses") return "Expenses"
  if (pathname === "/quotes") return "Quotes"
  if (pathname === "/settings") return "Settings"
  return "Calcite"
}

export function TopBar() {
  const { pathname } = useLocation()
  const { user, syncStatus, syncNow } = useAuth()
  const {
    mode,
    timeLeft,
    isRunning,
    formattedTime,
    toggleRunning,
    startFocusNow,
  } = useFocus()

  const isTimerModified = isRunning || timeLeft !== FOCUS_DURATIONS[mode]
  const pageTitle = getPageTitle(pathname)

  const openCommandPalette = () => {
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", ctrlKey: true }),
    )
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#09060E]/80 px-4 backdrop-blur-xl md:px-8">
      {/* Left: Mobile Logo or Desktop Breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <Link to="/" className="md:hidden">
          <CalciteLogo size={28} showWordmark showBadge />
        </Link>

        <div className="hidden items-center gap-2 text-xs md:flex">
          <span className="text-[#6F687A]">Calcite</span>
          <span className="text-[#3C314F]">/</span>
          <span className="font-medium text-[#F4F0FF]">{pageTitle}</span>
        </div>
      </div>

      {/* Right: Live Pomodoro Pill + Cloud Sync + Search */}
      <div className="flex items-center gap-2">
        {/* Live Focus Timer Pill */}
        {isTimerModified ? (
          <div className="flex items-center gap-1.5 rounded-full border border-[#9B6CFF]/35 bg-[#1B1328] py-1 pr-1.5 pl-2.5 text-xs">
            <span className="relative flex h-2 w-2">
              {isRunning && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#9B6CFF] opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  isRunning ? "bg-[#9B6CFF]" : "bg-amber-400"
                }`}
              />
            </span>
            <Link
              to="/today"
              className="font-mono font-semibold text-[#F4F0FF] hover:text-[#C7A6FF]"
            >
              {formattedTime}
            </Link>
            <span className="hidden text-[10px] text-[#9A91AA] sm:inline">
              {FOCUS_LABELS[mode]}
            </span>
            <button
              type="button"
              onClick={toggleRunning}
              aria-label={isRunning ? "Pause focus timer" : "Resume focus timer"}
              className="flex h-5 w-5 items-center justify-center rounded-full bg-[#9B6CFF] text-[#0B0812] transition hover:bg-[#8B56FF]"
            >
              {isRunning ? <Pause size={10} /> : <Play size={10} />}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={startFocusNow}
            className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#130E1C] px-3 py-1.5 text-xs text-[#9A91AA] transition hover:border-[#9B6CFF]/50 hover:text-[#F4F0FF] sm:inline-flex"
            title="Start 25-minute focus sprint"
          >
            <Timer size={13} className="text-[#9B6CFF]" />
            <span>Focus 25m</span>
          </button>
        )}

        {/* Sync Indicator */}
        {user ? (
          <button
            type="button"
            onClick={() => syncNow(false)}
            title="Click to sync with Render cloud"
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#130E1C] px-2.5 py-1.5 text-[11px] text-[#B9AEC9] transition hover:border-[#9B6CFF]/40 hover:text-[#F4F0FF]"
          >
            {syncStatus === "syncing" ? (
              <Loader2 size={12} className="animate-spin text-[#9B6CFF]" />
            ) : syncStatus === "offline" || syncStatus === "error" ? (
              <CloudOff size={12} className="text-amber-400" />
            ) : (
              <Check size={12} className="text-emerald-400" />
            )}
            <span className="hidden sm:inline">
              {syncStatus === "syncing"
                ? "Syncing"
                : syncStatus === "offline"
                  ? "Offline"
                  : "Synced"}
            </span>
          </button>
        ) : (
          <Link
            to="/settings"
            className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#130E1C] px-2.5 py-1.5 text-[11px] text-[#9A91AA] transition hover:border-[#9B6CFF]/40 hover:text-[#F4F0FF]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#9B6CFF]" />
            <span className="hidden sm:inline">Local mode</span>
          </Link>
        )}

        {/* Quick Search Button */}
        <button
          type="button"
          onClick={openCommandPalette}
          aria-label="Open command palette"
          className="flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#130E1C] p-2 text-[#9A91AA] transition hover:border-[#9B6CFF]/50 hover:text-[#F4F0FF] md:px-3 md:py-1.5"
        >
          <Search size={13} className="text-[#9B6CFF]" />
          <span className="hidden text-xs md:inline">Search</span>
          <kbd className="hidden rounded bg-[#21172F] px-1.5 py-0.5 text-[10px] text-[#9A91AA] lg:inline">
            ⌘K
          </kbd>
        </button>

        {/* Trial Themes Dropdown Button (icon-only) */}
        <ThemeSwitcher />
      </div>
    </header>
  )
}

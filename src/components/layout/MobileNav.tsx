import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  ChevronDown,
  CircleDollarSign,
  FileText,
  Home,
  Quote,
  Settings,
} from "lucide-react"
import { NavLink, useLocation } from "react-router-dom"

import { useCalcite } from "@/state/CalciteStore"

const itemClass = ({ isActive }: { isActive: boolean }) =>
  [
    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-1.5 text-[11px] transition",
    isActive
      ? "bg-[#21172F] text-[#F4F0FF]"
      : "text-[#9A91AA] hover:bg-[#18121F] hover:text-[#F4F0FF]",
  ].join(" ")

function MobileNav() {
  const { state } = useCalcite()
  const { pathname } = useLocation()
  const [isExpanded, setIsExpanded] = useState(false)
  const firstTaskFolder = state.taskFolders[0]?.slug ?? "inbox"

  const primaryItems = [
    { to: "/", label: "Home", icon: <Home size={18} />, end: true },
    { to: "/today", label: "Today", icon: <CalendarDays size={18} /> },
    {
      to: `/tasks/${firstTaskFolder}`,
      label: "Tasks",
      icon: <CheckSquare size={18} />,
    },
    { to: "/expenses", label: "Money", icon: <CircleDollarSign size={18} /> },
  ]

  const secondaryItems = [
    { to: "/notes", label: "Notes", icon: <FileText size={18} /> },
    { to: "/analytics", label: "Stats", icon: <BarChart3 size={18} /> },
    { to: "/quotes", label: "Quotes", icon: <Quote size={18} /> },
    { to: "/settings", label: "Settings", icon: <Settings size={18} /> },
  ]

  const isSecondaryActive = secondaryItems.some((item) =>
    pathname.startsWith(item.to),
  )

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-[#2B213A] bg-[#0F0B17]/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
      <div className="mx-auto max-w-lg">
        {/* Primary Row: 4 tabs + expand/collapse arrow button on the right */}
        <div className="flex items-center gap-1">
          <div className="grid flex-1 grid-cols-4 gap-1">
            {primaryItems.map((item) => (
              <NavLink
                className={itemClass}
                end={item.end}
                key={item.to}
                to={item.to}
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-label={isExpanded ? "Minimize navigation tabs" : "Show more navigation tabs"}
            aria-expanded={isExpanded}
            className={`relative flex h-11 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
              isExpanded
                ? "border-[#9B6CFF]/40 bg-[#21172F] text-[#F4F0FF]"
                : "border-white/[0.08] bg-[#14101D] text-[#9A91AA] hover:border-[#9B6CFF]/40 hover:text-[#F4F0FF]"
            }`}
          >
            <ChevronDown
              size={17}
              className={`text-[#9B6CFF] transition-transform duration-200 ${
                isExpanded ? "rotate-180" : ""
              }`}
            />
            {!isExpanded && isSecondaryActive && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-[#9B6CFF]"
              />
            )}
          </button>
        </div>

        {/* Expandable Secondary Row: Notes, Stats, Quotes, Settings */}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: "auto", marginTop: 4 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-1">
                <div className="grid flex-1 grid-cols-4 gap-1">
                  {secondaryItems.map((item) => (
                    <NavLink
                      className={itemClass}
                      key={item.to}
                      to={item.to}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
                </div>
                <div aria-hidden="true" className="w-9 shrink-0" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}

export default MobileNav

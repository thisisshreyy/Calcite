import { useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { useNavigate } from "react-router-dom"

import { useCalcite } from "@/state/CalciteStore"

export function ShortcutsList() {
  const navigate = useNavigate()
  const { state } = useCalcite()
  const [isHovered, setIsHovered] = useState(false)
  const firstTaskFolder = state.taskFolders[0]?.slug ?? "inbox"

  const primaryShortcuts = [
    {
      label: "Search",
      combo: "ctrl+k",
      onTrigger: () =>
        window.dispatchEvent(
          new KeyboardEvent("keydown", { key: "k", ctrlKey: true }),
        ),
    },
    { label: "Dashboard", combo: "g+d", onTrigger: () => navigate("/") },
    { label: "Today", combo: "g+t", onTrigger: () => navigate("/today") },
    {
      label: "Inbox",
      combo: "g+i",
      onTrigger: () => navigate(`/tasks/${firstTaskFolder}`),
    },
  ]

  const extraShortcuts = [
    { label: "Notes", combo: "g+n", onTrigger: () => navigate("/notes") },
    { label: "Expenses", combo: "g+e", onTrigger: () => navigate("/expenses") },
    { label: "Analytics", combo: "g+a", onTrigger: () => navigate("/analytics") },
    { label: "Quotes", combo: "g+q", onTrigger: () => navigate("/quotes") },
    { label: "Settings", combo: "g+s", onTrigger: () => navigate("/settings") },
  ]

  return (
    <div
      aria-label="Keyboard shortcuts"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="pointer-events-auto fixed right-4 bottom-4 z-10 hidden w-[124px] select-none opacity-25 transition-opacity duration-200 hover:opacity-75 @min-[1360px]:block"
    >
      <ul className="space-y-0.5 text-[10px] leading-[1.35] text-[#9A91AA]">
        {primaryShortcuts.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              onClick={item.onTrigger}
              className="flex w-full items-baseline justify-between gap-2 text-left transition hover:text-[#F4F0FF]"
            >
              <span className="truncate">{item.label}</span>
              <span className="shrink-0 font-mono text-[9.5px] lowercase opacity-85">
                {item.combo}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence initial={false}>
        {isHovered && (
          <motion.ul
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 2 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="space-y-0.5 overflow-hidden text-[10px] leading-[1.35] text-[#9A91AA]"
          >
            {extraShortcuts.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={item.onTrigger}
                  className="flex w-full items-baseline justify-between gap-2 text-left transition hover:text-[#F4F0FF]"
                >
                  <span className="truncate">{item.label}</span>
                  <span className="shrink-0 font-mono text-[9.5px] lowercase opacity-85">
                    {item.combo}
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

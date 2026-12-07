import { useState } from "react"
import {
  BarChart3,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  CircleDollarSign,
  FileText,
  LayoutDashboard,
  MessageSquareQuote,
  Search,
  Settings,
} from "lucide-react"
import { NavLink } from "react-router-dom"

import { CalciteLogo } from "../common/CalciteLogo"
import { useCalcite } from "../../state/CalciteStore"
import { GoogleAuthButton } from "../auth/GoogleAuthButton"

function Sidebar() {
  const { state } = useCalcite()
  const [isExpanded, setIsExpanded] = useState(false)

  const navItems = [
    {
      label: "Dashboard",
      to: "/",
      icon: LayoutDashboard,
    },
    {
      label: "Today",
      to: "/today",
      icon: CalendarDays,
    },
    {
      label: "Analytics",
      to: "/analytics",
      icon: BarChart3,
    },
    {
      label: "Expenses",
      to: "/expenses",
      icon: CircleDollarSign,
    },
  ]

  const pendingByFolder = (folderId: string) =>
    state.tasks.filter((task) => task.folderId === folderId && !task.completed)
      .length

  const linkStyle = (isActive: boolean) =>
    `flex items-center rounded-xl transition ${
      isExpanded
        ? "gap-3 px-3.5 py-2.5 text-sm"
        : "justify-center px-0 py-2.5"
    } ${
      isActive
        ? "border border-[#9B6CFF]/25 bg-[#1D142B] font-medium text-[#F4F0FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
        : "border border-transparent text-[#9A91AA] hover:bg-[#15101F] hover:text-[#F4F0FF]"
    }`

  return (
    <aside
      className={`relative hidden h-screen shrink-0 border-r border-white/[0.06] bg-[#0A0710]/95 backdrop-blur-xl transition-[width] duration-200 ease-out md:flex md:flex-col ${
        isExpanded ? "w-[272px]" : "w-[76px]"
      }`}
    >
      {/* Center Right-Edge Expand / Minimize Toggle Arrow */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-label={isExpanded ? "Minimize sidebar" : "Expand sidebar"}
        title={isExpanded ? "Minimize sidebar" : "Expand sidebar"}
        className="absolute top-1/2 right-0 z-40 flex h-12 w-6 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border border-white/[0.12] bg-[#14101D] text-[#9B6CFF] shadow-lg transition hover:border-[#9B6CFF]"
      >
        <ChevronRight
          size={15}
          className={`transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Top Calcite 2.0 Logo */}
      <div
        className={`flex items-center py-6 ${
          isExpanded ? "px-6" : "justify-center px-2"
        }`}
      >
        <NavLink to="/" className="inline-flex items-center" title="Calcite">
          <CalciteLogo
            size={36}
            showWordmark={isExpanded}
            showBadge={isExpanded}
          />
        </NavLink>
      </div>

      {/* Quick Jump Search */}
      <div className={isExpanded ? "px-4 pb-3" : "px-3 pb-3"}>
        <button
          onClick={() => {
            window.dispatchEvent(
              new KeyboardEvent("keydown", { key: "k", ctrlKey: true }),
            )
          }}
          title="Quick jump (Ctrl K)"
          aria-label="Quick jump search"
          className={`flex w-full items-center rounded-xl border border-white/[0.08] bg-[#130E1D] text-xs text-[#777080] transition hover:border-[#9B6CFF]/50 hover:text-[#F4F0FF] ${
            isExpanded ? "justify-between px-3.5 py-2" : "justify-center py-2.5"
          }`}
        >
          <span className="flex items-center gap-2">
            <Search size={isExpanded ? 14 : 16} className="text-[#9B6CFF]" />
            {isExpanded && <span>Quick jump…</span>}
          </span>
          {isExpanded && (
            <kbd className="rounded bg-[#21172F] px-1.5 py-0.5 text-[10px] text-[#9A91AA]">
              Ctrl K
            </kbd>
          )}
        </button>
      </div>

      {/* Main Navigation */}
      <div
        className={`flex-1 overflow-y-auto pb-6 ${
          isExpanded ? "px-4" : "px-3"
        }`}
      >
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                title={isExpanded ? undefined : item.label}
                aria-label={item.label}
                className={({ isActive }) => linkStyle(isActive)}
              >
                <Icon size={18} strokeWidth={1.9} />
                {isExpanded && <span>{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>

        {/* Tasks Folders */}
        <div className={isExpanded ? "mt-7" : "mt-4"}>
          {isExpanded ? (
            <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-[#6F687A]">
              Tasks
            </p>
          ) : (
            <div className="mx-2 mb-3 h-px bg-white/[0.06]" />
          )}

          <nav className={isExpanded ? "mt-2.5 space-y-1" : "space-y-1"}>
            {state.taskFolders.map((folder) => {
              const count = pendingByFolder(folder.id)
              return (
                <NavLink
                  key={folder.id}
                  to={`/tasks/${folder.slug}`}
                  title={
                    isExpanded
                      ? undefined
                      : `${folder.name}${count > 0 ? ` (${count})` : ""}`
                  }
                  aria-label={`Tasks: ${folder.name}`}
                  className={({ isActive }) =>
                    `relative flex items-center rounded-xl transition ${
                      isExpanded
                        ? "justify-between gap-2 px-3.5 py-2.5 text-sm"
                        : "justify-center px-0 py-2.5"
                    } ${
                      isActive
                        ? "border border-[#9B6CFF]/25 bg-[#1D142B] font-medium text-[#F4F0FF]"
                        : "border border-transparent text-[#9A91AA] hover:bg-[#15101F] hover:text-[#F4F0FF]"
                    }`
                  }
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <CheckSquare size={18} strokeWidth={1.8} />
                    {isExpanded && (
                      <span className="truncate">{folder.name}</span>
                    )}
                  </span>
                  {isExpanded && count > 0 && (
                    <span className="rounded-md bg-[#21172F] px-1.5 py-0.5 text-[10px] font-semibold text-[#C7A6FF]">
                      {count}
                    </span>
                  )}
                  {!isExpanded && count > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-2.5 h-1.5 w-1.5 rounded-full bg-[#9B6CFF]"
                    />
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        {/* Notes */}
        <div className={isExpanded ? "mt-7" : "mt-4"}>
          {isExpanded ? (
            <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-[#6F687A]">
              Notes
            </p>
          ) : (
            <div className="mx-2 mb-3 h-px bg-white/[0.06]" />
          )}

          <nav className={isExpanded ? "mt-2.5" : ""}>
            <NavLink
              to="/notes"
              title={isExpanded ? undefined : "Notes"}
              aria-label="Notes"
              className={({ isActive }) =>
                `flex items-center rounded-xl transition ${
                  isExpanded
                    ? "justify-between gap-2 px-3.5 py-2.5 text-sm"
                    : "justify-center px-0 py-2.5"
                } ${
                  isActive
                    ? "border border-[#9B6CFF]/25 bg-[#1D142B] font-medium text-[#F4F0FF]"
                    : "border border-transparent text-[#9A91AA] hover:bg-[#15101F] hover:text-[#F4F0FF]"
                }`
              }
            >
              <span className="flex items-center gap-3">
                <FileText size={18} strokeWidth={1.8} />
                {isExpanded && <span>Everything</span>}
              </span>
              {isExpanded && state.notes.length > 0 && (
                <span className="text-xs font-normal text-[#9A91AA]">
                  ({state.notes.length})
                </span>
              )}
            </NavLink>
          </nav>
        </div>
      </div>

      {/* Footer Links & Auth */}
      <div
        className={`border-t border-white/[0.06] py-4 ${
          isExpanded ? "px-4" : "px-3"
        }`}
      >
        <nav className="space-y-1">
          <NavLink
            to="/quotes"
            title={isExpanded ? undefined : "Quotes"}
            aria-label="Quotes"
            className={({ isActive }) => linkStyle(isActive)}
          >
            <MessageSquareQuote size={18} strokeWidth={1.8} />
            {isExpanded && <span>Quotes</span>}
          </NavLink>

          <NavLink
            to="/settings"
            title={isExpanded ? undefined : "Settings"}
            aria-label="Settings"
            className={({ isActive }) => linkStyle(isActive)}
          >
            <Settings size={18} strokeWidth={1.8} />
            {isExpanded && <span>Settings</span>}
          </NavLink>
        </nav>

        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <GoogleAuthButton
            compact
            iconOnly={!isExpanded}
            showDemoOption={false}
          />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar

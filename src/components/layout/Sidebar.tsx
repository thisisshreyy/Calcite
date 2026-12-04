import {
  BarChart3,
  CalendarDays,
  CheckSquare,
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

  return (
    <aside className="hidden h-screen w-[272px] shrink-0 border-r border-white/[0.06] bg-[#0A0710]/95 backdrop-blur-xl md:flex md:flex-col">
      <div className="px-6 py-6">
        <NavLink to="/" className="inline-block">
          <CalciteLogo size={36} showWordmark showBadge />
        </NavLink>
      </div>

      <div className="px-4 pb-3">
        <button
          onClick={() => {
            window.dispatchEvent(
              new KeyboardEvent("keydown", { key: "k", ctrlKey: true }),
            )
          }}
          className="flex w-full items-center justify-between rounded-xl border border-white/[0.08] bg-[#130E1D] px-3.5 py-2 text-xs text-[#777080] transition hover:border-[#9B6CFF]/50 hover:text-[#F4F0FF]"
        >
          <span className="flex items-center gap-2">
            <Search size={14} className="text-[#9B6CFF]" />
            <span>Quick jump…</span>
          </span>
          <kbd className="rounded bg-[#21172F] px-1.5 py-0.5 text-[10px] text-[#9A91AA]">
            Ctrl K
          </kbd>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-6">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "border border-[#9B6CFF]/25 bg-[#1D142B] text-[#F4F0FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                      : "border border-transparent text-[#9A91AA] hover:bg-[#15101F] hover:text-[#F4F0FF]"
                  }`
                }
              >
                <Icon size={17} strokeWidth={1.9} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-7">
          <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-[#6F687A]">
            Tasks
          </p>

          <nav className="mt-2.5 space-y-1">
            {state.taskFolders.map((folder) => {
              const count = pendingByFolder(folder.id)
              return (
                <NavLink
                  key={folder.id}
                  to={`/tasks/${folder.slug}`}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm transition ${
                      isActive
                        ? "border border-[#9B6CFF]/25 bg-[#1D142B] font-medium text-[#F4F0FF]"
                        : "border border-transparent text-[#9A91AA] hover:bg-[#15101F] hover:text-[#F4F0FF]"
                    }`
                  }
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <CheckSquare size={17} strokeWidth={1.8} />
                    <span className="truncate">{folder.name}</span>
                  </span>
                  {count > 0 && (
                    <span className="rounded-md bg-[#21172F] px-1.5 py-0.5 text-[10px] font-semibold text-[#C7A6FF]">
                      {count}
                    </span>
                  )}
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className="mt-7">
          <p className="px-3.5 text-[11px] font-semibold uppercase tracking-wider text-[#6F687A]">
            Notes
          </p>

          <nav className="mt-2.5">
            <NavLink
              to="/notes"
              className={({ isActive }) =>
                `flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm transition ${
                  isActive
                    ? "border border-[#9B6CFF]/25 bg-[#1D142B] font-medium text-[#F4F0FF]"
                    : "border border-transparent text-[#9A91AA] hover:bg-[#15101F] hover:text-[#F4F0FF]"
                }`
              }
            >
              <span className="flex items-center gap-3">
                <FileText size={17} strokeWidth={1.8} />
                <span>Everything</span>
              </span>
              {state.notes.length > 0 && (
                <span className="rounded-md bg-[#21172F] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A91AA]">
                  {state.notes.length}
                </span>
              )}
            </NavLink>
          </nav>
        </div>
      </div>

      <div className="border-t border-white/[0.06] px-4 py-4">
        <nav className="space-y-1">
          <NavLink
            to="/quotes"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                isActive
                  ? "border border-[#9B6CFF]/25 bg-[#1D142B] font-medium text-[#F4F0FF]"
                  : "border border-transparent text-[#9A91AA] hover:bg-[#15101F] hover:text-[#F4F0FF]"
              }`
            }
          >
            <MessageSquareQuote size={17} strokeWidth={1.8} />
            <span>Quotes</span>
          </NavLink>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                isActive
                  ? "border border-[#9B6CFF]/25 bg-[#1D142B] font-medium text-[#F4F0FF]"
                  : "border border-transparent text-[#9A91AA] hover:bg-[#15101F] hover:text-[#F4F0FF]"
              }`
            }
          >
            <Settings size={17} strokeWidth={1.8} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <GoogleAuthButton compact showDemoOption={false} />
        </div>
      </div>
    </aside>
  )
}

export default Sidebar

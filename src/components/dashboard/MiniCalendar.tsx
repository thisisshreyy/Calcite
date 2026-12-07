import { useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

import { getDayScore } from "@/lib/analytics"
import { dateKeyFromDate, formatDisplayDate, todayKey } from "@/lib/dates"
import { useCalcite } from "@/state/CalciteStore"

const WEEKDAY_HEADERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
]

type CalendarCell = {
  dateKey: string
  dayNumber: number
  inCurrentMonth: boolean
}

type PickerView = "days" | "months" | "years"

export function MiniCalendar() {
  const { state } = useCalcite()
  const today = todayKey()

  const [isOpen, setIsOpen] = useState(false)
  const [pickerView, setPickerView] = useState<PickerView>("days")
  const [selectedDate, setSelectedDate] = useState(today)
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [yearPageStart, setYearPageStart] = useState(
    () => new Date().getFullYear() - 5,
  )

  const containerRef = useRef<HTMLDivElement>(null)

  const closeCalendar = () => {
    setIsOpen(false)
    setPickerView("days")
  }

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        closeCalendar()
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCalendar()
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  const cells = useMemo<CalendarCell[]>(() => {
    const year = viewMonth.getFullYear()
    const month = viewMonth.getMonth()
    const firstWeekday = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const prevMonthDays = new Date(year, month, 0).getDate()

    const grid: CalendarCell[] = []

    for (let i = firstWeekday - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i
      grid.push({
        dateKey: dateKeyFromDate(new Date(year, month - 1, dayNum)),
        dayNumber: dayNum,
        inCurrentMonth: false,
      })
    }

    for (let d = 1; d <= daysInMonth; d++) {
      grid.push({
        dateKey: dateKeyFromDate(new Date(year, month, d)),
        dayNumber: d,
        inCurrentMonth: true,
      })
    }

    const remaining = (7 - (grid.length % 7)) % 7
    for (let d = 1; d <= remaining; d++) {
      grid.push({
        dateKey: dateKeyFromDate(new Date(year, month + 1, d)),
        dayNumber: d,
        inCurrentMonth: false,
      })
    }

    return grid
  }, [viewMonth])

  const tasksByDate = useMemo(() => {
    const map = new Map<string, number>()
    for (const task of state.tasks) {
      if (task.dueDate && !task.completed) {
        map.set(task.dueDate, (map.get(task.dueDate) ?? 0) + 1)
      }
    }
    return map
  }, [state.tasks])

  const shiftMonth = (delta: number) => {
    setViewMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1),
    )
  }

  const jumpToToday = () => {
    const now = new Date()
    setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1))
    setYearPageStart(now.getFullYear() - 5)
    setSelectedDate(today)
    setPickerView("days")
  }

  const currentViewYear = viewMonth.getFullYear()
  const currentViewMonth = viewMonth.getMonth()
  const selectedDayScore = getDayScore(state, selectedDate)
  const selectedPendingTasks = tasksByDate.get(selectedDate) ?? 0

  const headerTitle =
    pickerView === "years"
      ? `${yearPageStart} – ${yearPageStart + 11}`
      : pickerView === "months"
        ? String(currentViewYear)
        : viewMonth.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          })

  const yearGrid = useMemo(
    () => Array.from({ length: 12 }, (_, idx) => yearPageStart + idx),
    [yearPageStart],
  )

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={() => (isOpen ? closeCalendar() : setIsOpen(true))}
        aria-label="Open mini calendar"
        aria-expanded={isOpen}
        title="Open mini calendar"
        className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
          isOpen
            ? "border-[#9B6CFF] bg-[#21172F] text-[#9B6CFF]"
            : "border-white/[0.08] bg-[#14101D] text-[#9B6CFF] hover:border-[#9B6CFF]/60"
        }`}
      >
        <CalendarDays size={14} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 450, damping: 32 }}
            className="calcite-card absolute top-full left-0 z-50 mt-2 w-[296px] origin-top-left rounded-2xl p-4 shadow-2xl"
          >
            {/* Top Navigation Bar */}
            <div className="flex items-center justify-between gap-2 pb-3">
              <span className="text-xs font-semibold text-[#F4F0FF]">
                {headerTitle}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={jumpToToday}
                  className="rounded-md border border-white/[0.08] bg-[#1C1628] px-2 py-0.5 text-[10px] font-medium text-[#C7A6FF] transition hover:border-[#9B6CFF]"
                >
                  Today
                </button>
                <button
                  type="button"
                  aria-label={
                    pickerView === "years" ? "Previous years" : "Previous month"
                  }
                  onClick={() => {
                    if (pickerView === "years") {
                      setYearPageStart((y) => y - 12)
                    } else if (pickerView === "months") {
                      setViewMonth((prev) => new Date(prev.getFullYear() - 1, prev.getMonth(), 1))
                    } else {
                      shiftMonth(-1)
                    }
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1C1628] text-[#9A91AA] transition hover:border-[#9B6CFF] hover:text-[#F4F0FF]"
                >
                  <ChevronLeft size={13} />
                </button>
                <button
                  type="button"
                  aria-label={
                    pickerView === "years" ? "Next years" : "Next month"
                  }
                  onClick={() => {
                    if (pickerView === "years") {
                      setYearPageStart((y) => y + 12)
                    } else if (pickerView === "months") {
                      setViewMonth((prev) => new Date(prev.getFullYear() + 1, prev.getMonth(), 1))
                    } else {
                      shiftMonth(1)
                    }
                  }}
                  className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1C1628] text-[#9A91AA] transition hover:border-[#9B6CFF] hover:text-[#F4F0FF]"
                >
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>

            {/* Body: Days Grid / Months Grid / Years Grid */}
            <AnimatePresence mode="wait" initial={false}>
              {pickerView === "days" && (
                <motion.div
                  key="days"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                >
                  <div className="grid grid-cols-7 gap-1 pb-1.5 text-center text-[10px] font-semibold uppercase tracking-wider text-[#6F687A]">
                    {WEEKDAY_HEADERS.map((day) => (
                      <div key={day}>{day}</div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {cells.map((cell) => {
                      const isTodayCell = cell.dateKey === today
                      const isSelected = cell.dateKey === selectedDate
                      const hasTasks = (tasksByDate.get(cell.dateKey) ?? 0) > 0

                      return (
                        <button
                          key={cell.dateKey}
                          type="button"
                          onClick={() => setSelectedDate(cell.dateKey)}
                          className={`relative flex h-8 flex-col items-center justify-center rounded-lg text-xs transition ${
                            isTodayCell
                              ? "bg-[#9B6CFF] font-bold text-[#0B0812] shadow"
                              : isSelected
                                ? "border border-[#9B6CFF] bg-[#21172F] font-semibold text-[#F4F0FF]"
                                : cell.inCurrentMonth
                                  ? "text-[#F4F0FF] hover:bg-[#1C1628]"
                                  : "text-[#5E566A] opacity-45 hover:bg-[#1C1628]"
                          }`}
                        >
                          <span>{cell.dayNumber}</span>
                          {hasTasks && (
                            <span
                              aria-hidden="true"
                              className={`absolute bottom-1 h-1 w-1 rounded-full ${
                                isTodayCell ? "bg-[#0B0812]" : "bg-[#9B6CFF]"
                              }`}
                            />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </motion.div>
              )}

              {pickerView === "months" && (
                <motion.div
                  key="months"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="grid grid-cols-3 gap-2 py-2"
                >
                  {MONTH_SHORT.map((monthName, idx) => {
                    const active = idx === currentViewMonth
                    return (
                      <button
                        key={monthName}
                        type="button"
                        onClick={() => {
                          setViewMonth(new Date(currentViewYear, idx, 1))
                          setPickerView("days")
                        }}
                        className={`rounded-xl border py-2.5 text-xs font-medium transition ${
                          active
                            ? "border-[#9B6CFF] bg-[#9B6CFF] font-semibold text-[#0B0812] shadow"
                            : "border-white/[0.06] bg-[#14101D] text-[#DCD5E7] hover:border-[#9B6CFF]/50 hover:bg-[#1C1628]"
                        }`}
                      >
                        {monthName}
                      </button>
                    )
                  })}
                </motion.div>
              )}

              {pickerView === "years" && (
                <motion.div
                  key="years"
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="grid grid-cols-3 gap-2 py-2"
                >
                  {yearGrid.map((yr) => {
                    const active = yr === currentViewYear
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setViewMonth(new Date(yr, currentViewMonth, 1))
                          setPickerView("days")
                        }}
                        className={`rounded-xl border py-2.5 text-xs font-medium transition ${
                          active
                            ? "border-[#9B6CFF] bg-[#9B6CFF] font-semibold text-[#0B0812] shadow"
                            : "border-white/[0.06] bg-[#14101D] text-[#DCD5E7] hover:border-[#9B6CFF]/50 hover:bg-[#1C1628]"
                        }`}
                      >
                        {yr}
                      </button>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom Section: Selected Day beside Themed Month & Year Pill Triggers */}
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-[#F4F0FF]">
                  {formatDisplayDate(selectedDate, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
                <p className="truncate text-[10px] text-[#777080]">
                  {selectedPendingTasks > 0
                    ? `${selectedPendingTasks} task${selectedPendingTasks > 1 ? "s" : ""} due`
                    : selectedDayScore.total > 0
                      ? `${selectedDayScore.completed}/${selectedDayScore.total} habits`
                      : "Clear day"}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setPickerView((v) => (v === "months" ? "days" : "months"))
                  }
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                    pickerView === "months"
                      ? "border-[#9B6CFF] bg-[#21172F] text-[#C7A6FF]"
                      : "border-white/[0.08] bg-[#1C1628] text-[#F4F0FF] hover:border-[#9B6CFF]/50"
                  }`}
                >
                  <span>{MONTH_SHORT[currentViewMonth]}</span>
                  <ChevronDown
                    size={11}
                    className={`text-[#9B6CFF] transition-transform ${
                      pickerView === "months" ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setYearPageStart(currentViewYear - 5)
                    setPickerView((v) => (v === "years" ? "days" : "years"))
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                    pickerView === "years"
                      ? "border-[#9B6CFF] bg-[#21172F] text-[#C7A6FF]"
                      : "border-white/[0.08] bg-[#1C1628] text-[#F4F0FF] hover:border-[#9B6CFF]/50"
                  }`}
                >
                  <span>{currentViewYear}</span>
                  <ChevronDown
                    size={11}
                    className={`text-[#9B6CFF] transition-transform ${
                      pickerView === "years" ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

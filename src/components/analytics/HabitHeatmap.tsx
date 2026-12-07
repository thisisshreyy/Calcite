import { useMemo, useState } from "react"
import { addDays, formatDisplayDate, todayKey } from "@/lib/dates"
import { getDayScore } from "@/lib/analytics"
import { useCalcite } from "@/state/CalciteStore"

type HeatmapCell = {
  date: string
  score: number
  completed: number
  total: number
  isToday: boolean
}

export function HabitHeatmap() {
  const { state } = useCalcite()
  const today = todayKey()
  const [hoveredCell, setHoveredCell] = useState<HeatmapCell | null>(null)

  // Generate the last 52 weeks (364 days) of data ending on today
  const { weeks, monthLabels } = useMemo(() => {
    const todayDate = new Date(today)
    const dayOfWeek = todayDate.getDay() // 0 = Sunday, 6 = Saturday
    // End on current week's Saturday or Sunday
    const endDate = addDays(today, 6 - dayOfWeek)
    const startDate = addDays(endDate, -52 * 7 + 1)

    const matrix: HeatmapCell[][] = []
    let currentDay = startDate
    const months: { label: string; weekIndex: number }[] = []
    let lastMonth = ""

    for (let w = 0; w < 52; w++) {
      const week: HeatmapCell[] = []
      for (let d = 0; d < 7; d++) {
        if (currentDay <= endDate) {
          const score = getDayScore(state, currentDay)
          const cell: HeatmapCell = {
            date: currentDay,
            score: score.score,
            completed: score.completed,
            total: score.total,
            isToday: currentDay === today,
          }
          week.push(cell)

          // Check for month label change
          const dObj = new Date(currentDay)
          const monthName = dObj.toLocaleDateString("en-US", { month: "short" })
          if (monthName !== lastMonth && d === 0) {
            months.push({ label: monthName, weekIndex: w })
            lastMonth = monthName
          }

          currentDay = addDays(currentDay, 1)
        }
      }
      matrix.push(week)
    }

    return { weeks: matrix, monthLabels: months }
  }, [state, today])

  const getCellStyle = (cell: HeatmapCell) => {
    if (cell.date > today) {
      return { backgroundColor: "transparent", borderColor: "transparent" }
    }
    if (cell.total === 0 || cell.score === 0) return undefined
    if (cell.score < 34) {
      return {
        backgroundColor: "rgba(var(--calcite-accent-rgb), 0.28)",
        borderColor: "rgba(var(--calcite-accent-rgb), 0.4)",
      }
    }
    if (cell.score < 67) {
      return {
        backgroundColor: "rgba(var(--calcite-accent-rgb), 0.55)",
        borderColor: "rgba(var(--calcite-accent-rgb), 0.72)",
      }
    }
    if (cell.score < 100) {
      return {
        backgroundColor: "var(--calcite-accent)",
        borderColor: "var(--calcite-accent-soft)",
      }
    }
    return { backgroundColor: "#10B981", borderColor: "#34D399" }
  }

  return (
    <div className="calcite-card calcite-card-interactive rounded-2xl p-5">
      <div className="flex items-center justify-between pb-3">
        <div>
          <h3 className="font-semibold text-[#F4F0FF]">Yearly Habit Consistency</h3>
          <p className="text-xs text-[#777080]">365-day habit completion matrix</p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 text-[10px] text-[#777080]">
          <span>Less</span>
          <div className="h-2.5 w-2.5 rounded-sm border border-[#251A36] bg-[#181124]" />
          <div
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: "rgba(var(--calcite-accent-rgb), 0.28)" }}
          />
          <div
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: "rgba(var(--calcite-accent-rgb), 0.55)" }}
          />
          <div
            className="h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: "var(--calcite-accent)" }}
          />
          <div className="h-2.5 w-2.5 rounded-sm bg-[#10B981]" />
          <span>100%</span>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto pb-2">
        <div className="min-w-[700px]">
          {/* Month labels */}
          <div className="relative mb-1 flex h-4 text-[10px] text-[#6F687A]">
            {monthLabels.map((m, i) => (
              <span
                key={i}
                className="absolute"
                style={{ left: `${(m.weekIndex / 52) * 100}%` }}
              >
                {m.label}
              </span>
            ))}
          </div>

          {/* Grid: 7 rows x 52 columns */}
          <div className="flex gap-[3px]">
            {/* Day of week labels */}
            <div className="flex flex-col justify-between pr-2 text-[9px] text-[#5E566A]">
              <span>Sun</span>
              <span>Tue</span>
              <span>Thu</span>
              <span>Sat</span>
            </div>

            {/* Weeks */}
            {weeks.map((week, wIndex) => (
              <div key={wIndex} className="flex flex-col gap-[3px]">
                {week.map((cell) => {
                  const style = getCellStyle(cell)
                  const isEmpty =
                    cell.date <= today && (cell.total === 0 || cell.score === 0)
                  return (
                    <div
                      key={cell.date}
                      onMouseEnter={() => setHoveredCell(cell)}
                      onMouseLeave={() => setHoveredCell(null)}
                      style={style}
                      className={`h-[11px] w-[11px] rounded-xs border transition-transform hover:scale-125 ${
                        isEmpty
                          ? "border-[#251A36] bg-[#181124]"
                          : "border-transparent"
                      } ${cell.isToday ? "ring-1 ring-[#9B6CFF]" : ""}`}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tooltip / Status bar */}
      <div className="mt-2 min-h-6 text-xs text-[#9A91AA]">
        {hoveredCell ? (
          <span>
            <strong className="text-[#F4F0FF]">
              {formatDisplayDate(hoveredCell.date, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </strong>
            : {hoveredCell.score}% score ({hoveredCell.completed} of {hoveredCell.total} habits completed)
          </span>
        ) : (
          <span className="text-[#5F586A]">Hover or tap any square to view daily score</span>
        )}
      </div>
    </div>
  )
}

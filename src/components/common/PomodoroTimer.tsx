import { useState } from "react"
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Timer,
} from "lucide-react"
import { useCalcite } from "@/state/CalciteStore"
import { FOCUS_LABELS, useFocus, type TimerMode } from "@/state/FocusContext"

export function PomodoroTimer() {
  const { state } = useCalcite()
  const {
    mode,
    isRunning,
    selectedTaskId,
    sessionsCompleted,
    formattedTime,
    progressPercent,
    setSelectedTaskId,
    toggleRunning,
    switchMode,
    resetTimer,
    skipSession,
  } = useFocus()

  const [isExpanded, setIsExpanded] = useState(true)

  const activeTasks = state.tasks.filter((task) => !task.completed)
  const selectedTask = state.tasks.find((task) => task.id === selectedTaskId)

  return (
    <div className="calcite-card calcite-card-interactive rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#21172F] text-[#9B6CFF]">
            <Timer size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#F4F0FF]">
              Focus Pomodoro
            </h3>
            <p className="text-[11px] text-[#777080]">
              {sessionsCompleted} session{sessionsCompleted !== 1 ? "s" : ""}{" "}
              completed today
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          aria-label={isExpanded ? "Collapse focus timer" : "Expand focus timer"}
          className="rounded-lg p-1.5 text-[#777080] hover:bg-[#1C1628] hover:text-[#F4F0FF]"
        >
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-4">
          {/* Mode Tabs */}
          <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/[0.08] bg-[#0B0812]/80 p-1 text-xs">
            {(["focus", "shortBreak", "longBreak"] as TimerMode[]).map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => switchMode(tab)}
                  className={`rounded-lg py-1.5 font-medium transition ${
                    mode === tab
                      ? "bg-[#9B6CFF] text-[#0B0812] shadow"
                      : "text-[#9A91AA] hover:text-[#F4F0FF]"
                  }`}
                >
                  {FOCUS_LABELS[tab]}
                </button>
              ),
            )}
          </div>

          {/* Clock */}
          <div className="my-5 text-center">
            <div className="font-mono text-5xl font-bold tracking-tight text-[#F4F0FF]">
              {formattedTime}
            </div>
            <div className="mx-auto mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#211A2B]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#9B6CFF] to-[#67E8F9] transition-all duration-700"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Linked Task */}
          <div className="mb-4">
            <select
              value={selectedTaskId}
              onChange={(e) => setSelectedTaskId(e.target.value)}
              className="w-full rounded-xl border border-white/[0.08] bg-[#0B0812]/80 px-3 py-2 text-xs text-[#DCD5E7] outline-none focus:border-[#9B6CFF]"
            >
              <option value="">Link a task to this focus sprint…</option>
              {activeTasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
            {selectedTask && (
              <p className="mt-1.5 truncate text-[11px] text-[#C7A6FF]">
                Focusing on: {selectedTask.title}
              </p>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-2.5">
            <button
              onClick={resetTimer}
              title="Reset"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#1C1628] text-[#9A91AA] transition hover:border-[#9B6CFF] hover:text-[#F4F0FF]"
            >
              <RotateCcw size={16} />
            </button>

            <button
              onClick={toggleRunning}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#9B6CFF] py-2.5 text-sm font-semibold text-[#0B0812] shadow-lg shadow-[#9B6CFF]/20 transition hover:bg-[#8B56FF]"
            >
              {isRunning ? <Pause size={17} /> : <Play size={17} />}
              <span>{isRunning ? "Pause" : `Start ${FOCUS_LABELS[mode]}`}</span>
            </button>

            <button
              onClick={skipSession}
              title="Skip to next phase"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#1C1628] text-[#9A91AA] transition hover:border-[#9B6CFF] hover:text-[#F4F0FF]"
            >
              <SkipForward size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

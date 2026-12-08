import { useState, type FormEvent } from "react"
import { motion } from "framer-motion"
import {
  CheckSquare,
  CircleDollarSign,
  FilePlus2,
  Play,
  Plus,
  X,
} from "lucide-react"
import { useNavigate } from "react-router-dom"

import ExpensesCard from "@/components/dashboard/ExpensesCard"
import { CalciteDatePicker } from "@/components/common/CalciteDatePicker"
import { FocusTile } from "@/components/common/FocusTile"
import HabitsCard from "@/components/dashboard/HabitsCard"
import { MiniCalendar } from "@/components/dashboard/MiniCalendar"
import NotesCard from "@/components/dashboard/NotesCard"
import QuoteCard from "@/components/dashboard/QuoteCard"
import ScoreCard from "@/components/dashboard/ScoreCard"
import { ShortcutsList } from "@/components/dashboard/ShortcutsList"
import TasksCard from "@/components/dashboard/TasksCard"
import WeeklyProgress from "@/components/dashboard/WeeklyProgress"
import { getDayScore, getWeeklyScores } from "@/lib/analytics"
import { formatDisplayDate, getGreeting, todayKey } from "@/lib/dates"
import { useCalcite } from "@/state/CalciteStore"
import { useFocus } from "@/state/FocusContext"
import { useToast } from "@/state/ToastContext"

function Dashboard() {
  const { state, dispatch } = useCalcite()
  const { startFocusNow } = useFocus()
  const { toast } = useToast()
  const navigate = useNavigate()

  const today = todayKey()
  const todayScore = getDayScore(state, today)
  const week = getWeeklyScores(state, today)

  const [quickPanel, setQuickPanel] = useState<"none" | "task" | "expense">("none")
  const [taskTitle, setTaskTitle] = useState("")
  const [taskPriority, setTaskPriority] = useState<"low" | "medium" | "high">("medium")
  const [expenseAmount, setExpenseAmount] = useState("")
  const [expenseCategory, setExpenseCategory] = useState(
    () => state.expenseCategories[0] ?? "Food",
  )
  const [expenseDate, setExpenseDate] = useState(() => todayKey())
  const [expenseNote, setExpenseNote] = useState("")

  const defaultFolder = state.taskFolders[0]

  const handleQuickTask = (e: FormEvent) => {
    e.preventDefault()
    if (!taskTitle.trim() || !defaultFolder) return

    dispatch({
      type: "task/create",
      input: {
        title: taskTitle.trim(),
        details: "",
        folderId: defaultFolder.id,
        dueDate: today,
        priority: taskPriority,
      },
    })
    toast({
      title: "Task scheduled for today",
      description: taskTitle.trim(),
      variant: "success",
    })
    setTaskTitle("")
    setQuickPanel("none")
  }

  const handleQuickExpense = (e: FormEvent) => {
    e.preventDefault()
    const amt = Number(expenseAmount)
    if (!amt || amt <= 0) return

    dispatch({
      type: "expense/create",
      input: {
        amount: amt,
        category: expenseCategory,
        note: expenseNote.trim(),
        date: expenseDate,
      },
    })
    const dateLabel =
      expenseDate !== today
        ? ` · ${formatDisplayDate(expenseDate, { month: "short", day: "numeric" })}`
        : ""
    toast({
      title: `Logged ₹${amt.toLocaleString("en-IN")}`,
      description:
        expenseCategory +
        (expenseNote.trim() ? ` · ${expenseNote.trim()}` : "") +
        dateLabel,
      variant: "success",
    })
    setExpenseAmount("")
    setExpenseNote("")
    setExpenseDate(today)
    setQuickPanel("none")
  }

  const handleQuickNote = () => {
    const folder = state.noteFolders[0]
    if (!folder) return
    dispatch({
      type: "note/create",
      input: {
        title: `Quick Note (${formatDisplayDate(today, { month: "short", day: "numeric" })})`,
        content: "# Quick Note\n\n",
        folderId: folder.id,
      },
    })
    toast({
      title: "Created new note",
      description: "Opening Markdown workspace…",
      variant: "info",
    })
    navigate("/notes")
  }

  return (
    <main className="@container relative flex-1">
      <ShortcutsList />
      <div className="mx-auto max-w-6xl px-5 py-7 md:px-10 md:py-9">
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative z-30 mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <MiniCalendar />
              <p className="text-xs font-medium uppercase tracking-wider text-[#9A91AA]">
                {formatDisplayDate(today, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>

            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-[#F4F0FF] md:text-4xl">
              {getGreeting()}
            </h1>

            <p className="mt-1.5 text-sm text-[#777080]">
              Your personal command center for habits, tasks, notes, and spending.
            </p>
          </div>

          {/* Quick-Actions Dock */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setQuickPanel(quickPanel === "task" ? "none" : "task")}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                quickPanel === "task"
                  ? "border-[#9B6CFF] bg-[#9B6CFF] text-[#0B0812]"
                  : "border-white/[0.08] bg-[#14101D] text-[#E3DCFA] hover:border-[#9B6CFF]/50"
              }`}
            >
              <CheckSquare size={14} />
              <span>Quick Task</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setQuickPanel(quickPanel === "expense" ? "none" : "expense")
              }
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                quickPanel === "expense"
                  ? "border-[#9B6CFF] bg-[#9B6CFF] text-[#0B0812]"
                  : "border-white/[0.08] bg-[#14101D] text-[#E3DCFA] hover:border-[#9B6CFF]/50"
              }`}
            >
              <CircleDollarSign size={14} />
              <span>Log Expense</span>
            </button>

            <button
              type="button"
              onClick={handleQuickNote}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#14101D] px-3.5 py-2 text-xs font-medium text-[#E3DCFA] transition hover:border-[#9B6CFF]/50"
            >
              <FilePlus2 size={14} />
              <span>New Note</span>
            </button>

            <button
              type="button"
              onClick={() => {
                startFocusNow()
                navigate("/today")
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B6CFF] px-3.5 py-2 text-xs font-semibold text-[#0B0812] shadow-lg shadow-[#9B6CFF]/20 transition hover:brightness-110"
            >
              <Play size={13} />
              <span>Focus 25m</span>
            </button>
          </div>
        </motion.header>

        {/* Expandable Quick Action Forms */}
        {quickPanel === "task" && (
          <motion.form
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleQuickTask}
            className="calcite-card mb-6 flex flex-col gap-3 rounded-2xl border-[#9B6CFF]/30 p-4 sm:flex-row sm:items-center"
          >
            <input
              autoFocus
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="What needs to get done today?"
              className="flex-1 rounded-xl border border-white/[0.08] bg-[#0B0812] px-3.5 py-2 text-sm text-[#F4F0FF] outline-none placeholder:text-[#5E566A] focus:border-[#9B6CFF]"
            />
            <select
              value={taskPriority}
              onChange={(e) =>
                setTaskPriority(e.target.value as "low" | "medium" | "high")
              }
              className="rounded-xl border border-white/[0.08] bg-[#0B0812] px-3 py-2 text-xs text-[#F4F0FF] outline-none focus:border-[#9B6CFF]"
            >
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B6CFF] px-4 py-2 text-xs font-semibold text-[#0B0812] hover:bg-[#8B56FF]"
              >
                <Plus size={14} /> Add Task
              </button>
              <button
                type="button"
                onClick={() => setQuickPanel("none")}
                className="rounded-xl border border-white/[0.08] p-2 text-[#777080] hover:text-[#F4F0FF]"
              >
                <X size={15} />
              </button>
            </div>
          </motion.form>
        )}

        {quickPanel === "expense" && (
          <motion.form
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleQuickExpense}
            className="calcite-card relative z-20 mb-6 flex flex-col gap-3 rounded-2xl border-[#9B6CFF]/30 p-4 sm:flex-row sm:flex-wrap sm:items-center"
          >
            <input
              autoFocus
              type="number"
              value={expenseAmount}
              onChange={(e) => setExpenseAmount(e.target.value)}
              placeholder="Amount in ₹"
              className="w-full rounded-xl border border-white/[0.08] bg-[#0B0812] px-3.5 py-2 text-sm text-[#F4F0FF] outline-none placeholder:text-[#5E566A] focus:border-[#9B6CFF] sm:w-32"
            />
            <select
              value={expenseCategory}
              onChange={(e) => setExpenseCategory(e.target.value)}
              className="rounded-xl border border-white/[0.08] bg-[#0B0812] px-3 py-2 text-xs text-[#F4F0FF] outline-none focus:border-[#9B6CFF]"
            >
              {state.expenseCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <div className="w-full sm:w-40">
              <CalciteDatePicker
                compact
                value={expenseDate}
                onChange={setExpenseDate}
                ariaLabel="Expense date"
              />
            </div>
            <input
              type="text"
              value={expenseNote}
              onChange={(e) => setExpenseNote(e.target.value)}
              placeholder="Note (optional)"
              className="flex-1 rounded-xl border border-white/[0.08] bg-[#0B0812] px-3.5 py-2 text-sm text-[#F4F0FF] outline-none placeholder:text-[#5E566A] focus:border-[#9B6CFF]"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#9B6CFF] px-4 py-2 text-xs font-semibold text-[#0B0812] hover:bg-[#8B56FF]"
              >
                <Plus size={14} /> Log
              </button>
              <button
                type="button"
                onClick={() => setQuickPanel("none")}
                className="rounded-xl border border-white/[0.08] p-2 text-[#777080] hover:text-[#F4F0FF]"
              >
                <X size={15} />
              </button>
            </div>
          </motion.form>
        )}

        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.04 }}
          className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]"
        >
          <FocusTile className="flex flex-col [&>*]:flex-1">
            <ScoreCard score={todayScore} />
          </FocusTile>
          <FocusTile className="flex flex-col [&>*]:flex-1">
            <WeeklyProgress data={week} />
          </FocusTile>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.08 }}
          className="mt-5 grid items-start gap-5 xl:grid-cols-[1.2fr_0.8fr]"
        >
          <FocusTile>
            <HabitsCard />
          </FocusTile>
          <div className="flex flex-col gap-5">
            <FocusTile>
              <TasksCard />
            </FocusTile>
            <FocusTile>
              <NotesCard />
            </FocusTile>
            <FocusTile>
              <ExpensesCard />
            </FocusTile>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, delay: 0.12 }}
          className="mt-5"
        >
          <FocusTile>
            <QuoteCard />
          </FocusTile>
        </motion.section>
      </div>
    </main>
  )
}

export default Dashboard

import { Check, ExternalLink } from "lucide-react"
import { Link } from "react-router-dom"

import { todayKey } from "@/lib/dates"
import { useCalcite } from "@/state/CalciteStore"
import { useToast } from "@/state/ToastContext"

const priorityBadgeClass = {
  none: "border-white/[0.06] bg-white/[0.03] text-[#777080]",
  low: "border-sky-400/20 bg-sky-400/10 text-sky-300",
  medium: "border-[#9B6CFF]/25 bg-[#9B6CFF]/10 text-[#C7A6FF]",
  high: "border-rose-400/25 bg-rose-400/10 text-rose-300",
}

function TasksCard() {
  const { state, dispatch } = useCalcite()
  const { toast } = useToast()
  const today = todayKey()
  const tasks = state.tasks
    .filter((task) => task.dueDate === today)
    .sort((left, right) => Number(left.completed) - Number(right.completed))

  const folderForTask = (folderId: string) =>
    state.taskFolders.find((folder) => folder.id === folderId)

  return (
    <section className="calcite-card calcite-card-interactive rounded-2xl p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#B9AEC9]">Today's tasks</p>
          <p className="mt-1 text-xs text-[#6F687A]">
            Tasks are tracked separately from habit score
          </p>
        </div>

        <Link
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#191326] px-3 py-2 text-xs font-medium text-[#B9AEC9] transition hover:border-[#9B6CFF]/50 hover:text-[#F4F0FF]"
          to={`/tasks/${state.taskFolders[0]?.slug ?? "inbox"}`}
        >
          Open tasks
          <ExternalLink size={13} />
        </Link>
      </div>

      <div className="mt-5 divide-y divide-white/[0.06]">
        {tasks.length > 0 ? (
          tasks.map((task) => {
            const folder = folderForTask(task.folderId)

            return (
              <div
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                key={task.id}
              >
                <div className="flex items-start gap-3">
                  <button
                    aria-label={
                      task.completed
                        ? `Mark ${task.title} incomplete`
                        : `Mark ${task.title} complete`
                    }
                    className={`mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-md border transition active:scale-90 ${
                      task.completed
                        ? "border-[#9B6CFF] bg-[#9B6CFF] text-[#0B0812]"
                        : "border-[#4A3C5B] hover:border-[#9B6CFF]"
                    }`}
                    onClick={() => {
                      dispatch({ type: "task/toggle", id: task.id })
                      if (!task.completed) {
                        toast({
                          title: "Task completed",
                          description: task.title,
                          variant: "success",
                        })
                      }
                    }}
                    type="button"
                  >
                    {task.completed && <Check size={13} strokeWidth={3} />}
                  </button>

                  <div>
                    <p
                      className={
                        task.completed
                          ? "text-sm text-[#6F687A] line-through"
                          : "text-sm text-[#F4F0FF]"
                      }
                    >
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#777080]">
                      {folder?.name ?? "Tasks"}
                    </p>
                  </div>
                </div>

                <span
                  className={`w-fit rounded-md border px-2 py-0.5 text-[10px] font-medium capitalize ${priorityBadgeClass[task.priority]}`}
                >
                  {task.priority === "none" ? "Normal" : task.priority}
                </span>
              </div>
            )
          })
        ) : (
          <div className="rounded-xl border border-dashed border-white/[0.08] bg-[#0B0812]/60 p-5 text-sm text-[#777080]">
            Nothing is due today. Use Quick Task above to schedule one.
          </div>
        )}
      </div>
    </section>
  )
}

export default TasksCard

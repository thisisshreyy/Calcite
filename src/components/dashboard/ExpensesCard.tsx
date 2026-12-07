import { useMemo } from "react"
import { CircleDollarSign, ExternalLink } from "lucide-react"
import { Link } from "react-router-dom"

import { useCalcite } from "@/state/CalciteStore"

function ExpensesCard() {
  const { state } = useCalcite()
  const expenses = state.expenses
  const monthlyBudget = state.settings.monthlyBudget ?? 0

  const { todayTotal, monthTotal, recentExpenses } = useMemo(() => {
    const now = new Date()
    const todayStr = now.toDateString()

    let todaySum = 0
    let monthSum = 0

    for (const item of expenses) {
      const d = new Date(item.date)
      if (d.toDateString() === todayStr) {
        todaySum += item.amount
      }
      if (
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      ) {
        monthSum += item.amount
      }
    }

    const recent = [...expenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3)

    return { todayTotal: todaySum, monthTotal: monthSum, recentExpenses: recent }
  }, [expenses])

  const formatMoney = (value: number) =>
    `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`

  const budgetPercent =
    monthlyBudget > 0
      ? Math.min(100, Math.round((monthTotal / monthlyBudget) * 100))
      : 0

  return (
    <section className="calcite-card calcite-card-interactive rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#B9AEC9]">Expenses</p>
          <p className="mt-0.5 text-xs text-[#6F687A]">
            {expenses.length === 0
              ? "Track daily spending"
              : `${expenses.length} recorded transaction${expenses.length === 1 ? "" : "s"}`}
          </p>
        </div>

        <Link
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#191326]/40 px-3 py-1.5 text-xs font-medium text-[#B9AEC9] opacity-60 transition hover:border-[#9B6CFF]/50 hover:bg-[#191326]/80 hover:text-[#F4F0FF] hover:opacity-100"
          to="/expenses"
        >
          Open expenses
          <ExternalLink size={12} />
        </Link>
      </div>

      {/* Compact Totals */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-white/[0.06] bg-[#0B0812]/60 px-3 py-2.5">
          <p className="text-[11px] text-[#777080]">Today</p>
          <p className="mt-0.5 text-lg font-semibold text-[#F4F0FF]">
            {formatMoney(todayTotal)}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-[#0B0812]/60 px-3 py-2.5">
          <p className="text-[11px] text-[#777080]">This month</p>
          <p className="mt-0.5 text-lg font-semibold text-[#F4F0FF]">
            {formatMoney(monthTotal)}
          </p>
        </div>
      </div>

      {monthlyBudget > 0 && (
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px] text-[#777080]">
            <span>Monthly budget ({budgetPercent}%)</span>
            <span className="text-[#C7A6FF]">
              {formatMoney(Math.max(0, monthlyBudget - monthTotal))} left
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[#1F152B]">
            <div
              className={`h-full rounded-full transition-all ${
                budgetPercent > 90
                  ? "bg-[#FF7AB8]"
                  : budgetPercent > 70
                    ? "bg-amber-400"
                    : "bg-[#9B6CFF]"
              }`}
              style={{ width: `${budgetPercent}%` }}
            />
          </div>
        </div>
      )}

      {recentExpenses.length > 0 ? (
        <div className="mt-3 divide-y divide-white/[0.06]">
          {recentExpenses.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center justify-between gap-3 py-2"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <CircleDollarSign
                  size={14}
                  className="shrink-0 text-[#9B6CFF]"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-[#F4F0FF]">
                    {expense.note || expense.category}
                  </p>
                  {expense.note && (
                    <p className="truncate text-[10px] text-[#777080]">
                      {expense.category}
                    </p>
                  )}
                </div>
              </div>
              <span className="shrink-0 text-xs font-semibold text-[#C7A6FF]">
                {formatMoney(expense.amount)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-white/[0.08] bg-[#0B0812]/50 px-3.5 py-2.5 text-xs text-[#777080]">
          No expenses logged yet. Use Log Expense above to add one.
        </div>
      )}
    </section>
  )
}

export default ExpensesCard

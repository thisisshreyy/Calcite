import { useMemo, useState } from "react"

import { useCalcite } from "@/state/CalciteStore"
import { useToast } from "@/state/ToastContext"
import { formatDisplayDate, todayKey } from "@/lib/dates"
import { CalciteDatePicker } from "@/components/common/CalciteDatePicker"
import { FocusTile } from "@/components/common/FocusTile"
import {
  ArrowDown,
  CircleDollarSign,
  Pencil,
  Plus,
  Settings2,
  Target,
  Trash2,
  X,
} from "lucide-react"

function Expenses() {
  const { state, dispatch } = useCalcite()
  const { toast } = useToast()
  const expenses = state.expenses
  const categories = state.expenseCategories
  const amounts = state.expenseAmounts

  const [category, setCategory] = useState(() => categories[0] ?? "Other")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [expenseDate, setExpenseDate] = useState(() => todayKey())
  const [showCategoryManager, setShowCategoryManager] = useState(false)
  const [showAmountManager, setShowAmountManager] = useState(false)
  const [newCategory, setNewCategory] = useState("")
  const [newAmount, setNewAmount] = useState("")
  const [isEditingBudget, setIsEditingBudget] = useState(false)
  const [budgetInput, setBudgetInput] = useState(
    state.settings.monthlyBudget ? String(state.settings.monthlyBudget) : "",
  )

  const monthlyBudget = state.settings.monthlyBudget ?? 0

  const handleSaveBudget = () => {
    const num = Number(budgetInput)
    if (num > 0) {
      dispatch({ type: "settings/update", settings: { monthlyBudget: num } })
      toast({
        title: "Monthly budget updated",
        description: `Target set to ₹${num.toLocaleString("en-IN")}`,
        variant: "success",
      })
    }
    setIsEditingBudget(false)
  }

  const addExpense = () => {
    const numericAmount = Number(amount)

    if (!numericAmount || numericAmount <= 0) {
      return
    }

    dispatch({
      type: "expense/create",
      input: {
        amount: numericAmount,
        category,
        note: note.trim(),
        date: expenseDate,
      },
    })
    const dateLabel =
      expenseDate !== todayKey()
        ? ` · ${formatDisplayDate(expenseDate, { month: "short", day: "numeric" })}`
        : ""
    toast({
      title: `Recorded ₹${numericAmount.toLocaleString("en-IN")}`,
      description:
        category + (note.trim() ? ` · ${note.trim()}` : "") + dateLabel,
      variant: "success",
    })
    setAmount("")
    setNote("")
    setExpenseDate(todayKey())
  }

  const removeExpense = (id: string) => {
    dispatch({ type: "expense/delete", id })
  }

  const addCategory = () => {
    const value = newCategory.trim()

    if (!value || categories.includes(value)) {
      return
    }

    dispatch({ type: "expense-category/add", value })
    setCategory(value)
    setNewCategory("")
  }

  const deleteCategory = (value: string) => {
    if (categories.length <= 1) {
      return
    }

    dispatch({ type: "expense-category/delete", value })

    if (category === value) {
      setCategory(categories.find((item) => item !== value) ?? "Other")
    }
  }

  const addAmountPreset = () => {
    const value = Number(newAmount)

    if (!value || value <= 0 || amounts.includes(value)) {
      return
    }

    dispatch({ type: "expense-amount/add", value })
    setNewAmount("")
  }

  const deleteAmountPreset = (value: number) => {
    dispatch({ type: "expense-amount/delete", value })
  }

  const total = useMemo(
    () => expenses.reduce((sum, expense) => sum + expense.amount, 0),
    [expenses],
  )

  const todayTotal = useMemo(() => {
    const today = new Date().toDateString()

    return expenses
      .filter((expense) => new Date(expense.date).toDateString() === today)
      .reduce((sum, expense) => sum + expense.amount, 0)
  }, [expenses])

  const monthTotal = useMemo(() => {
    const now = new Date()

    return expenses
      .filter((expense) => {
        const date = new Date(expense.date)
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        )
      })
      .reduce((sum, expense) => sum + expense.amount, 0)
  }, [expenses])

  const categoryTotals = useMemo(() => {
    const totals: Record<string, number> = {}

    for (const expense of expenses) {
      totals[expense.category] =
        (totals[expense.category] ?? 0) + expense.amount
    }

    return Object.entries(totals).sort((a, b) => b[1] - a[1])
  }, [expenses])

  const formatMoney = (value: number) =>
    `₹${value.toLocaleString("en-IN", {
      maximumFractionDigits: 0,
    })}`

  const now = new Date()
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const daysLeft = Math.max(1, daysInMonth - now.getDate() + 1)
  const monthElapsedPercent = Math.round((now.getDate() / daysInMonth) * 100)
  const budgetRemaining = Math.max(0, monthlyBudget - monthTotal)
  const safeDailySpend = monthlyBudget > 0 ? Math.floor(budgetRemaining / daysLeft) : 0
  const budgetUsedPercent =
    monthlyBudget > 0 ? Math.min(100, Math.round((monthTotal / monthlyBudget) * 100)) : 0
  const paceStatus =
    monthlyBudget <= 0
      ? null
      : budgetUsedPercent > monthElapsedPercent + 12
        ? { label: "Ahead of pace", tone: "border-rose-400/25 bg-rose-400/10 text-rose-300" }
        : budgetUsedPercent > monthElapsedPercent - 5
          ? { label: "On pace", tone: "border-[#9B6CFF]/25 bg-[#9B6CFF]/10 text-[#C7A6FF]" }
          : { label: "Under pace", tone: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300" }

  return (
    <main className="min-w-0 flex-1">
      <div className="mx-auto max-w-6xl px-5 py-8 md:px-10 md:py-10">
        <p className="text-xs font-medium uppercase tracking-wider text-[#9A91AA]">
          Personal finance
        </p>

        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-[#F4F0FF]">
              Expenses
            </h1>
            <p className="mt-2 text-[#777080]">
              Quickly record and understand where your money goes.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowCategoryManager(true)}
              className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#14101D] px-4 py-2.5 text-sm text-[#B9AEC9] transition hover:border-[#9B6CFF]/40 hover:bg-[#1C1628]"
            >
              <Settings2 size={16} />
              Categories
            </button>

            <button
              onClick={() => setShowAmountManager(true)}
              className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#14101D] px-4 py-2.5 text-sm text-[#B9AEC9] transition hover:border-[#9B6CFF]/40 hover:bg-[#1C1628]"
            >
              <Settings2 size={16} />
              Amounts
            </button>
          </div>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FocusTile className="flex flex-col [&>*]:flex-1">
            <div className="calcite-card calcite-card-interactive rounded-2xl p-5">
              <p className="text-sm text-[#777080]">Today</p>
              <p className="mt-2 text-3xl font-semibold text-[#F4F0FF]">
                {formatMoney(todayTotal)}
              </p>
            </div>
          </FocusTile>

          <FocusTile className="flex flex-col [&>*]:flex-1">
            <div className="calcite-card calcite-card-interactive rounded-2xl p-5">
              <p className="text-sm text-[#777080]">This month</p>
              <p className="mt-2 text-3xl font-semibold text-[#F4F0FF]">
                {formatMoney(monthTotal)}
              </p>
            </div>
          </FocusTile>

          {/* Monthly Budget Card */}
          <FocusTile className="flex flex-col [&>*]:flex-1">
            <div className="calcite-card calcite-card-interactive rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-sm text-[#777080]">
                <Target size={14} className="text-[#9B6CFF]" />
                <span>Monthly Budget</span>
              </span>
              <div className="flex items-center gap-1.5">
                {paceStatus && !isEditingBudget && (
                  <span
                    className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${paceStatus.tone}`}
                  >
                    {paceStatus.label}
                  </span>
                )}
                <button
                  onClick={() => setIsEditingBudget(!isEditingBudget)}
                  className="rounded p-1 text-[#777080] hover:text-[#9B6CFF]"
                  title="Edit monthly budget"
                >
                  <Pencil size={13} />
                </button>
              </div>
            </div>

            {isEditingBudget ? (
              <div className="mt-2 flex gap-1.5">
                <input
                  type="number"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  placeholder="Budget in ₹"
                  className="w-full rounded-lg border border-[#2B213A] bg-[#0F0B17] px-2 py-1 text-xs text-[#F4F0FF] outline-none focus:border-[#9B6CFF]"
                  autoFocus
                />
                <button
                  onClick={handleSaveBudget}
                  className="rounded-lg bg-[#9B6CFF] px-2.5 py-1 text-xs font-semibold text-[#0B0812]"
                >
                  Save
                </button>
              </div>
            ) : monthlyBudget > 0 ? (
              <>
                <p className="mt-2 text-3xl font-semibold text-[#F4F0FF]">
                  {formatMoney(monthlyBudget)}
                </p>
                <div className="mt-2.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1F152B]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        budgetUsedPercent > 90
                          ? "bg-[#FF7AB8]"
                          : budgetUsedPercent > 70
                            ? "bg-amber-400"
                            : "bg-gradient-to-r from-[#9B6CFF] to-[#67E8F9]"
                      }`}
                      style={{ width: `${budgetUsedPercent}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#777080]">
                    <span>{formatMoney(budgetRemaining)} left</span>
                    <span className="text-[#C7A6FF]">~{formatMoney(safeDailySpend)}/day</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="mt-2">
                <p className="text-xl font-medium text-[#5E566A]">Not set</p>
                <button
                  onClick={() => setIsEditingBudget(true)}
                  className="mt-1 text-xs text-[#9B6CFF] hover:underline"
                >
                  + Set monthly target
                </button>
              </div>
            )}
          </div>
          </FocusTile>

          <FocusTile className="flex flex-col [&>*]:flex-1">
            <div className="calcite-card calcite-card-interactive rounded-2xl p-5">
              <p className="text-sm text-[#777080]">All recorded</p>
              <p className="mt-2 text-3xl font-semibold text-[#F4F0FF]">
                {formatMoney(total)}
              </p>
            </div>
          </FocusTile>
        </section>

        <FocusTile className="relative z-20 mt-6">
          <section className="calcite-card calcite-card-interactive rounded-2xl p-5 md:p-6">
          <div className="flex items-center gap-2">
            <CircleDollarSign size={20} className="text-[#9B6CFF]" />
            <h2 className="font-semibold text-[#F4F0FF]">Add expense</h2>
          </div>

          <div className="mt-5">
            <p className="mb-3 text-xs uppercase tracking-wider text-[#777080]">
              Category
            </p>

            <div className="flex flex-wrap gap-2">
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => setCategory(item)}
                  className={`rounded-xl px-4 py-2.5 text-sm transition ${
                    category === item
                      ? "bg-[#9B6CFF] text-white"
                      : "border border-[#2B213A] bg-[#1C1628] text-[#B9AEC9] hover:bg-[#251C32]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="mb-3 text-xs uppercase tracking-wider text-[#777080]">
              Amount
            </p>

            <div className="flex flex-wrap gap-2">
              {amounts.map((value) => (
                <button
                  key={value}
                  onClick={() => setAmount(String(value))}
                  className={`rounded-xl px-4 py-2.5 text-sm transition ${
                    amount === String(value)
                      ? "bg-[#9B6CFF] text-white"
                      : "border border-[#2B213A] bg-[#1C1628] text-[#B9AEC9] hover:bg-[#251C32]"
                  }`}
                >
                  ₹{value.toLocaleString("en-IN")}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              addExpense()
            }}
            className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[150px_185px_1fr_auto]"
          >
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777080]">
                ₹
              </span>
              <input
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                type="number"
                min="0"
                placeholder="Amount"
                className="w-full rounded-xl border border-[#2B213A] bg-[#0F0B17] py-3 pl-9 pr-4 text-[#F4F0FF] outline-none placeholder:text-[#5F586A] focus:border-[#9B6CFF]"
              />
            </div>

            <CalciteDatePicker
              value={expenseDate}
              onChange={setExpenseDate}
              ariaLabel="Expense date"
            />

            <input
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Optional note — e.g. college canteen"
              className="rounded-xl border border-[#2B213A] bg-[#0F0B17] px-4 py-3 text-[#F4F0FF] outline-none placeholder:text-[#5F586A] focus:border-[#9B6CFF]"
            />

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#9B6CFF] px-5 py-3 font-medium text-white transition hover:brightness-110"
            >
              <Plus size={18} />
              Add
            </button>
          </form>
        </section>
        </FocusTile>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <FocusTile>
            <section className="calcite-card calcite-card-interactive rounded-2xl">
            <div className="border-b border-[#2B213A] px-5 py-4">
              <h2 className="font-semibold text-[#F4F0FF]">
                Recent expenses
              </h2>
            </div>

            {expenses.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <ArrowDown className="mx-auto text-[#5F586A]" size={26} />
                <p className="mt-3 text-[#9A91AA]">No expenses yet.</p>
                <p className="mt-1 text-sm text-[#5F586A]">
                  Your spending history will appear here.
                </p>
              </div>
            ) : (
              <div>
                {[...expenses]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .slice(0, 20)
                  .map((expense) => (
                  <div
                    key={expense.id}
                    className="flex items-center justify-between gap-4 border-b border-[#21192C] px-5 py-4 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[#F4F0FF]">
                        {expense.category}
                      </p>

                      <p className="mt-1 truncate text-sm text-[#777080]">
                        {expense.note || "No note"} ·{" "}
                        {new Date(expense.date).toLocaleDateString("en-IN")}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="font-semibold text-[#F4F0FF]">
                        {formatMoney(expense.amount)}
                      </span>

                      <button
                        onClick={() => removeExpense(expense.id)}
                        className="rounded-lg p-2 text-[#777080] transition hover:bg-[#251C32] hover:text-[#E9A7C0]"
                        title="Delete expense"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
          </FocusTile>

          <FocusTile>
            <section className="calcite-card calcite-card-interactive rounded-2xl p-5">
            <h2 className="font-semibold text-[#F4F0FF]">
              Spending by category
            </h2>

            {categoryTotals.length === 0 ? (
              <p className="mt-8 text-sm text-[#777080]">
                Add some expenses to see the breakdown.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {categoryTotals.map(([name, value]) => (
                  <div key={name}>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#B9AEC9]">{name}</span>
                      <span className="font-medium text-[#F4F0FF]">
                        {formatMoney(value)}
                      </span>
                    </div>

                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#0F0B16]">
                      <div
                        className="h-full rounded-full bg-[#9B6CFF]"
                        style={{
                          width: `${Math.min((value / Math.max(total, 1)) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
          </FocusTile>
        </div>
      </div>

      {showCategoryManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#2B213A] bg-[#14101D] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#F4F0FF]">
                Expense categories
              </h2>

              <button
                onClick={() => setShowCategoryManager(false)}
                className="text-[#777080] hover:text-[#F4F0FF]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 flex gap-2">
              <input
                value={newCategory}
                onChange={(event) => setNewCategory(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    addCategory()
                  }
                }}
                placeholder="New category"
                className="min-w-0 flex-1 rounded-xl border border-[#2B213A] bg-[#0F0B16] px-4 py-3 text-[#F4F0FF] outline-none focus:border-[#9B6CFF]"
              />

              <button
                onClick={addCategory}
                className="rounded-xl bg-[#9B6CFF] px-4 text-white"
              >
                <Plus size={18} />
              </button>
            </div>

            <div className="mt-5 max-h-72 space-y-2 overflow-y-auto">
              {categories.map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between rounded-xl bg-[#1C1628] px-4 py-3"
                >
                  <span className="text-sm text-[#F4F0FF]">{item}</span>

                  <button
                    onClick={() => deleteCategory(item)}
                    className="text-[#777080] hover:text-[#E9A7C0]"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAmountManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#2B213A] bg-[#14101D] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#F4F0FF]">
                Amount presets
              </h2>

              <button
                onClick={() => setShowAmountManager(false)}
                className="text-[#777080] hover:text-[#F4F0FF]"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 flex gap-2">
              <input
                value={newAmount}
                onChange={(event) => setNewAmount(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    addAmountPreset()
                  }
                }}
                type="number"
                min="1"
                placeholder="e.g. 30"
                className="min-w-0 flex-1 rounded-xl border border-[#2B213A] bg-[#0F0B16] px-4 py-3 text-[#F4F0FF] outline-none focus:border-[#9B6CFF]"
              />

              <button
                onClick={addAmountPreset}
                className="rounded-xl bg-[#9B6CFF] px-4 text-white"
              >
                <Plus size={18} />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2">
              {amounts.map((value) => (
                <div
                  key={value}
                  className="flex items-center justify-between rounded-xl bg-[#1C1628] px-4 py-3"
                >
                  <span className="text-sm text-[#F4F0FF]">
                    ₹{value.toLocaleString("en-IN")}
                  </span>

                  <button
                    onClick={() => deleteAmountPreset(value)}
                    className="text-[#777080] hover:text-[#E9A7C0]"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

export default Expenses


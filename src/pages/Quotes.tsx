import { useState, type FormEvent, type KeyboardEvent } from "react"
import { Pencil, Plus, Trash2, X } from "lucide-react"

import { useCalcite } from "@/state/CalciteStore"
import { useToast } from "@/state/ToastContext"
import { FocusTile } from "@/components/common/FocusTile"

const inputClass =
  "w-full rounded-xl border border-[#2B213A] bg-[#0F0B17] px-3.5 py-2.5 text-sm text-[#F4F0FF] outline-none transition placeholder:text-[#6F687A] focus:border-[#9B6CFF]"
const buttonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#2B213A] bg-[#1C1628] px-4 py-2.5 text-sm text-[#F4F0FF] transition hover:border-[#9B6CFF]"

function Quotes() {
  const { state, dispatch } = useCalcite()
  const { toast } = useToast()
  // null = form closed, "" = creating new quote, "<id>" = editing existing quote
  const [editing, setEditing] = useState<string | null>(null)
  const [text, setText] = useState("")
  const [author, setAuthor] = useState("")
  const [category, setCategory] = useState("")

  const open = (id?: string) => {
    const quote = id ? state.quotes.find((q) => q.id === id) : undefined
    setEditing(id ?? "")
    setText(quote?.text ?? "")
    setAuthor(quote?.author ?? "")
    setCategory(quote?.category ?? "")
  }

  const close = () => {
    setEditing(null)
    setText("")
    setAuthor("")
    setCategory("")
  }

  const submitQuote = () => {
    if (!text.trim()) return

    const input = { text, author, category }
    if (editing) {
      dispatch({ type: "quote/update", id: editing, input })
      toast({
        title: "Quote updated",
        variant: "success",
      })
    } else {
      dispatch({ type: "quote/create", input })
      toast({
        title: "Quote saved",
        description: author.trim() || "Added to your inspiration library",
        variant: "success",
      })
    }
    close()
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    submitQuote()
  }

  const handleFormKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.shiftKey && e.key === "Enter") {
      e.preventDefault()
      submitQuote()
    }
  }

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-4xl px-5 py-8 md:px-10 md:py-10">
        <p className="text-xs font-medium uppercase tracking-wider text-[#9A91AA]">
          Inspiration
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-[#F4F0FF]">
              Quotes
            </h1>
            <p className="mt-2 text-[#777080]">
              Save the words worth remembering.
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#9B6CFF] px-4 py-2.5 text-sm font-semibold text-[#0B0812] shadow-lg shadow-[#9B6CFF]/20 transition hover:bg-[#8B56FF]"
            onClick={() => open()}
          >
            <Plus size={16} /> Add quote
          </button>
        </div>

        {editing !== null && (
          <form
            onSubmit={save}
            onKeyDown={handleFormKeyDown}
            className="calcite-card mt-6 rounded-2xl border-[#9B6CFF]/30 p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-medium text-[#F4F0FF]">
                {editing ? "Edit quote" : "New quote"}
              </h2>
              <button
                type="button"
                aria-label="Close quote form"
                className="rounded-lg p-1 text-[#777080] hover:text-[#F4F0FF]"
                onClick={close}
              >
                <X size={18} />
              </button>
            </div>

            <textarea
              autoFocus
              required
              className={`${inputClass} mt-4 min-h-28 resize-y`}
              placeholder="Write something worth keeping…"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                className={inputClass}
                placeholder="Author (optional)"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
              <input
                className={inputClass}
                placeholder="Category (optional)"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#777080]">
                Press{" "}
                <kbd className="rounded border border-white/[0.08] bg-[#0B0812]/80 px-1.5 py-0.5 font-mono text-[10px] text-[#C7A6FF]">
                  Shift + Enter
                </kbd>{" "}
                to save
              </p>

              <div className="flex gap-2">
                <button type="button" onClick={close} className={buttonClass}>
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#9B6CFF] px-4 py-2.5 text-sm font-semibold text-[#0B0812] transition hover:bg-[#8B56FF]"
                >
                  Save quote
                </button>
              </div>
            </div>
          </form>
        )}

        <div className="mt-6 grid gap-4">
          {state.quotes.length ? (
            state.quotes.map((q) => (
              <FocusTile key={q.id}>
                <article className="calcite-card calcite-card-interactive rounded-2xl p-5">
                  <p className="text-lg leading-8 text-[#F4F0FF]">“{q.text}”</p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 text-sm text-[#9A91AA]">
                      {q.author.trim() && <span>{q.author}</span>}
                      {q.category.trim() && (
                        <span className="rounded-full bg-[#21172F] px-2.5 py-0.5 text-xs text-[#C7A6FF]">
                          {q.category}
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        aria-label="Edit quote"
                        className={buttonClass}
                        onClick={() => open(q.id)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete quote"
                        className={buttonClass}
                        onClick={() => {
                          dispatch({ type: "quote/delete", id: q.id })
                          toast({
                            title: "Quote deleted",
                            variant: "info",
                          })
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              </FocusTile>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-[#2B213A] p-10 text-center text-sm text-[#777080]">
              No quotes yet. Add one you want to see on your dashboard.
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

export default Quotes

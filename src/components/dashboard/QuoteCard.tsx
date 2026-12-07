import { RefreshCw } from "lucide-react"

import { useCalcite } from "@/state/CalciteStore"

function QuoteCard() {
  const { state, dispatch } = useCalcite()
  const quote =
    state.quotes.find(
      (item) => item.id === state.settings.lastDashboardQuoteId,
    ) ?? state.quotes[0]

  return (
    <section className="calcite-card calcite-card-interactive rounded-2xl p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#777080]">
            Daily reflection
          </p>

          {quote ? (
            <>
              <blockquote className="mt-4 max-w-3xl text-lg leading-relaxed text-[#F4F0FF] md:text-xl">
                "{quote.text}"
              </blockquote>

              {(quote.author.trim() || quote.category.trim()) && (
                <div className="mt-4 flex flex-wrap items-center gap-2.5 text-sm text-[#9A91AA]">
                  {quote.author.trim() && <span>— {quote.author}</span>}
                  {quote.category.trim() && (
                    <span className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 text-[11px] text-[#777080]">
                      {quote.category}
                    </span>
                  )}
                </div>
              )}
            </>
          ) : (
            <p className="mt-4 text-sm text-[#777080]">
              Save a few quotes and Calcite will surface one here.
            </p>
          )}
        </div>

        <button
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#191326] px-3.5 py-2 text-xs font-medium text-[#B9AEC9] transition hover:border-[#9B6CFF]/50 hover:text-[#F4F0FF] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={state.quotes.length === 0}
          onClick={() => dispatch({ type: "quote/shuffle-dashboard" })}
          type="button"
        >
          <RefreshCw size={14} />
          Shuffle
        </button>
      </div>
    </section>
  )
}

export default QuoteCard

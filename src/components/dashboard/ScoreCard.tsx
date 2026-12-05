import { Sparkles, Target } from "lucide-react"

import type { DayScore } from "@/lib/analytics"

function ScoreCard({ score }: { score: DayScore }) {
  const radius = 44
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (score.score / 100) * circumference

  const momentumLabel =
    score.total === 0
      ? "Schedule active habits to track daily momentum"
      : score.score >= 85
        ? "Peak consistency today"
        : score.score >= 50
          ? "Solid progress — keep pushing"
          : "Every habit builds momentum"

  return (
    <section className="calcite-card calcite-card-interactive flex flex-col justify-between rounded-2xl p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#B9AEC9]">Today's score</p>
          <p className="mt-1 text-xs text-[#6F687A]">
            {score.earned} of {score.possible} habit points earned
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#9B6CFF]/20 bg-[#21172F] text-[#C7A6FF]">
          {score.score >= 85 ? <Sparkles size={17} /> : <Target size={17} />}
        </div>
      </div>

      <div className="my-6 flex items-center gap-6">
        {/* Animated SVG Circular Progress Ring */}
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="8"
            />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="url(#scoreRingGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out"
            />
            <defs>
              <linearGradient id="scoreRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--calcite-accent)" />
                <stop offset="100%" stopColor="#67E8F9" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tracking-tight text-[#F4F0FF]">
              {score.score}%
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-1.5">
            <span className="text-5xl font-semibold tracking-tight text-[#F4F0FF]">
              {score.score}
            </span>
            <span className="text-base text-[#6F687A]">/100</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#9A91AA]">
            {momentumLabel}
          </p>
        </div>
      </div>

      <div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${score.score}%`,
              background:
                "linear-gradient(90deg, var(--calcite-accent) 0%, #67E8F9 100%)",
            }}
          />
        </div>

        <p className="mt-3 text-xs text-[#777080]">
          {score.total === 0
            ? "No active habits are scheduled for today."
            : `${score.completed} of ${score.total} scheduled habits complete`}
        </p>
      </div>
    </section>
  )
}

export default ScoreCard

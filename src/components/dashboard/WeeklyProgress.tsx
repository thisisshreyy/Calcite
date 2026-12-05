import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import type { DayScore } from "@/lib/analytics"
import { useTheme } from "@/state/ThemeContext"

function WeeklyProgress({ data }: { data: DayScore[] }) {
  const { resolvedTheme, accentColor } = useTheme()
  const isLight = resolvedTheme === "light"
  const avg =
    data.length > 0
      ? Math.round(data.reduce((sum, d) => sum + d.score, 0) / data.length)
      : 0

  return (
    <section className="calcite-card calcite-card-interactive rounded-2xl p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#B9AEC9]">Weekly progress</p>
          <p className="mt-1 text-xs text-[#6F687A]">
            7-day average: <span className="text-[#C7A6FF]">{avg}%</span>
          </p>
        </div>

        <span className="rounded-full border border-[#9B6CFF]/20 bg-[#21172F] px-3 py-1 text-xs font-medium text-[#C7A6FF]">
          Last 7 days
        </span>
      </div>

      <div className="mt-6 h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="scoreGradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={accentColor} stopOpacity={0.38} />
                <stop offset="100%" stopColor={accentColor} stopOpacity={0} />
              </linearGradient>
            </defs>

            <XAxis
              axisLine={false}
              dataKey="label"
              tick={{ fill: isLight ? "#6F687A" : "#777080", fontSize: 12 }}
              tickLine={false}
            />

            <YAxis
              axisLine={false}
              domain={[0, 100]}
              tick={{ fill: isLight ? "#6F687A" : "#777080", fontSize: 12 }}
              tickLine={false}
              width={30}
            />

            <Tooltip
              contentStyle={{
                background: isLight ? "#FFFFFF" : "#161121",
                border: isLight
                  ? "1px solid rgba(25,18,45,0.12)"
                  : "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
                color: isLight ? "#161224" : "#F4F0FF",
                boxShadow: "0 12px 28px rgba(0,0,0,0.22)",
              }}
              formatter={(value, name, entry) => [
                `${value}% (${entry.payload.earned}/${entry.payload.possible})`,
                name,
              ]}
              labelStyle={{ color: accentColor }}
            />

            <Area
              dataKey="score"
              fill="url(#scoreGradient)"
              stroke={accentColor}
              strokeWidth={2.2}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

export default WeeklyProgress

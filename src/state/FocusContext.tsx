/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { useToast } from "./ToastContext"

export type TimerMode = "focus" | "shortBreak" | "longBreak"

export const FOCUS_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
}

export const FOCUS_LABELS: Record<TimerMode, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
}

function playGentleChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(587.33, ctx.currentTime)
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3)
    gain.gain.setValueAtTime(0.18, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 1.1)
  } catch {
    // AudioContext requires prior user gesture
  }
}

type FocusContextValue = {
  mode: TimerMode
  timeLeft: number
  isRunning: boolean
  selectedTaskId: string
  sessionsCompleted: number
  formattedTime: string
  progressPercent: number
  setSelectedTaskId: (id: string) => void
  toggleRunning: () => void
  startFocusNow: () => void
  switchMode: (nextMode: TimerMode) => void
  resetTimer: () => void
  skipSession: () => void
}

const FocusContext = createContext<FocusContextValue | undefined>(undefined)

export function FocusProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast()
  const [mode, setMode] = useState<TimerMode>("focus")
  const [timeLeft, setTimeLeft] = useState(FOCUS_DURATIONS.focus)
  const [isRunning, setIsRunning] = useState(false)
  const [selectedTaskId, setSelectedTaskId] = useState("")
  const [sessionsCompleted, setSessionsCompleted] = useState(0)
  const intervalRef = useRef<number | null>(null)

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          playGentleChime()
          if (mode === "focus") {
            setSessionsCompleted((c) => c + 1)
            setMode("shortBreak")
            toast({
              title: "Focus session complete",
              description: "Time for a 5-minute recharge break.",
              variant: "success",
            })
            return FOCUS_DURATIONS.shortBreak
          }
          setMode("focus")
          toast({
            title: "Break finished",
            description: "Ready for the next 25-minute focus sprint.",
            variant: "info",
          })
          return FOCUS_DURATIONS.focus
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning, mode, toast])

  const switchMode = useCallback((nextMode: TimerMode) => {
    setIsRunning(false)
    setMode(nextMode)
    setTimeLeft(FOCUS_DURATIONS[nextMode])
  }, [])

  const resetTimer = useCallback(() => {
    setIsRunning(false)
    setTimeLeft(FOCUS_DURATIONS[mode])
  }, [mode])

  const skipSession = useCallback(() => {
    setIsRunning(false)
    if (mode === "focus") {
      setMode("shortBreak")
      setTimeLeft(FOCUS_DURATIONS.shortBreak)
    } else {
      setMode("focus")
      setTimeLeft(FOCUS_DURATIONS.focus)
    }
  }, [mode])

  const toggleRunning = useCallback(() => {
    setIsRunning((prev) => !prev)
  }, [])

  const startFocusNow = useCallback(() => {
    setMode("focus")
    setTimeLeft(FOCUS_DURATIONS.focus)
    setIsRunning(true)
    toast({
      title: "Focus session started",
      description: "25 minutes on the clock — stay in flow.",
      variant: "info",
    })
  }, [toast])

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
  const totalDuration = FOCUS_DURATIONS[mode]
  const progressPercent = ((totalDuration - timeLeft) / totalDuration) * 100

  return (
    <FocusContext.Provider
      value={{
        mode,
        timeLeft,
        isRunning,
        selectedTaskId,
        sessionsCompleted,
        formattedTime,
        progressPercent,
        setSelectedTaskId,
        toggleRunning,
        startFocusNow,
        switchMode,
        resetTimer,
        skipSession,
      }}
    >
      {children}
    </FocusContext.Provider>
  )
}

export function useFocus() {
  const ctx = useContext(FocusContext)
  if (!ctx) {
    throw new Error("useFocus must be used inside FocusProvider")
  }
  return ctx
}

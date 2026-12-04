/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react"
import { AnimatePresence, motion } from "framer-motion"
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react"

export type ToastVariant = "success" | "info" | "warning" | "error"

export type ToastItem = {
  id: string
  title: string
  description?: string
  variant: ToastVariant
}

type ToastContextValue = {
  toast: (options: {
    title: string
    description?: string
    variant?: ToastVariant
    durationMs?: number
  }) => void
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

const variantStyles: Record<
  ToastVariant,
  { border: string; iconColor: string; Icon: typeof CheckCircle2 }
> = {
  success: {
    border: "border-emerald-500/25",
    iconColor: "text-emerald-400",
    Icon: CheckCircle2,
  },
  info: {
    border: "border-[#9B6CFF]/30",
    iconColor: "text-[#C7A6FF]",
    Icon: Info,
  },
  warning: {
    border: "border-amber-400/30",
    iconColor: "text-amber-400",
    Icon: AlertCircle,
  },
  error: {
    border: "border-rose-500/30",
    iconColor: "text-rose-400",
    Icon: AlertCircle,
  },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const toast = useCallback(
    ({
      title,
      description,
      variant = "success",
      durationMs = 3200,
    }: {
      title: string
      description?: string
      variant?: ToastVariant
      durationMs?: number
    }) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }])
      window.setTimeout(() => {
        dismiss(id)
      }, durationMs)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-24 z-[60] flex w-full max-w-xs flex-col gap-2 md:right-6 md:bottom-6"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const { border, iconColor, Icon } = variantStyles[item.variant]
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${border} bg-[#14101D]/95 px-3.5 py-3 shadow-[0_14px_34px_rgba(0,0,0,0.65)] backdrop-blur-xl`}
              >
                <Icon size={17} className={`mt-0.5 shrink-0 ${iconColor}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#F4F0FF]">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="mt-0.5 text-[11px] leading-snug text-[#9A91AA]">
                      {item.description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => dismiss(item.id)}
                  className="rounded p-0.5 text-[#6F687A] transition hover:text-[#F4F0FF]"
                >
                  <X size={14} />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error("useToast must be used inside ToastProvider")
  }
  return ctx
}

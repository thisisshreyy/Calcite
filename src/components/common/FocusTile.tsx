import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"

interface FocusTileProps {
  children: ReactNode
  className?: string
}

/**
 * Gently pops a tile upward/forward whenever it sits inside the lower-middle
 * active band of the scrollable viewport, while preserving inner hover glow.
 */
export function FocusTile({ children, className = "" }: FocusTileProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [inSection, setInSection] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const scrollContainer = el.closest(".overflow-y-auto") as HTMLElement | null
    let frameId = 0

    const measure = () => {
      frameId = 0
      const target = ref.current
      if (!target) return

      const rect = target.getBoundingClientRect()
      const rootRect = scrollContainer
        ? scrollContainer.getBoundingClientRect()
        : {
            top: 0,
            height: window.innerHeight,
          }

      const bandTop = rootRect.top + Math.min(rootRect.height * 0.26, 210)
      const bandBottom =
        rootRect.top + Math.max(bandTop - rootRect.top + 220, rootRect.height * 0.82)

      const overlap = Math.max(
        0,
        Math.min(rect.bottom, bandBottom) - Math.max(rect.top, bandTop),
      )

      if (overlap <= 0) {
        setInSection(false)
        return
      }

      const activeBandHeight = Math.max(1, bandBottom - bandTop)
      const tileCenterY = rect.top + rect.height / 2

      const nextInSection =
        rect.height > activeBandHeight * 0.9
          ? overlap >= activeBandHeight * 0.3
          : tileCenterY >= bandTop && tileCenterY <= bandBottom

      setInSection(nextInSection)
    }

    const scheduleMeasure = () => {
      if (frameId) return
      frameId = window.requestAnimationFrame(measure)
    }

    measure()
    const settleTimer = window.setTimeout(measure, 320)

    const resizeObserver = new ResizeObserver(scheduleMeasure)
    resizeObserver.observe(el)
    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", scheduleMeasure, {
        passive: true,
      })
    } else {
      window.addEventListener("scroll", scheduleMeasure, { passive: true })
    }
    window.addEventListener("resize", scheduleMeasure)

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId)
      window.clearTimeout(settleTimer)
      resizeObserver.disconnect()
      if (scrollContainer) {
        scrollContainer.removeEventListener("scroll", scheduleMeasure)
      } else {
        window.removeEventListener("scroll", scheduleMeasure)
      }
      window.removeEventListener("resize", scheduleMeasure)
    }
  }, [])

  return (
    <motion.div
      ref={ref}
      animate={
        prefersReducedMotion
          ? undefined
          : {
              scale: inSection ? 1.015 : 1,
              y: inSection ? -4 : 0,
            }
      }
      transition={{
        type: "spring",
        stiffness: 340,
        damping: 26,
        mass: 0.75,
      }}
      className={`transform-gpu ${className}`}
    >
      {children}
    </motion.div>
  )
}

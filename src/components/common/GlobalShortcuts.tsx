import { useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"

import { useCalcite } from "@/state/CalciteStore"

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true
  return target.isContentEditable
}

const CODE_TO_LETTER: Record<string, string> = {
  KeyG: "g",
  KeyD: "d",
  KeyT: "t",
  KeyI: "i",
  KeyN: "n",
  KeyE: "e",
  KeyA: "a",
  KeyQ: "q",
  KeyS: "s",
}

export function GlobalShortcuts() {
  const navigate = useNavigate()
  const { state } = useCalcite()
  const gPendingRef = useRef(false)
  const timerRef = useRef<number | null>(null)

  const firstTaskFolder = state.taskFolders[0]?.slug ?? "inbox"

  useEffect(() => {
    const clearPending = () => {
      gPendingRef.current = false
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }

    const armPending = () => {
      clearPending()
      gPendingRef.current = true
      timerRef.current = window.setTimeout(clearPending, 1500)
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return

      if (event.ctrlKey || event.metaKey || event.altKey) {
        clearPending()
        return
      }

      if (isEditableTarget(event.target)) {
        clearPending()
        return
      }

      const letter = CODE_TO_LETTER[event.code] ?? event.key.toLowerCase()

      if (!gPendingRef.current) {
        if (letter === "g") {
          armPending()
        }
        return
      }

      if (letter === "g") {
        armPending()
        return
      }

      const routeMap: Record<string, string> = {
        d: "/",
        t: "/today",
        i: `/tasks/${firstTaskFolder}`,
        n: "/notes",
        e: "/expenses",
        a: "/analytics",
        q: "/quotes",
        s: "/settings",
      }

      const destination = routeMap[letter]
      clearPending()

      if (destination) {
        event.preventDefault()
        navigate(destination)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      clearPending()
    }
  }, [firstTaskFolder, navigate])

  return null
}

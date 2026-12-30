import { useEffect, type RefObject } from "react"

/** O dedo já rola uma fileira sozinho; isto dá ao mouse o mesmo gesto, com o embalo no fim. */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let from: { x: number; left: number } | null = null
    let last = { x: 0, t: 0, v: 0 }
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return
      from = { x: e.clientX, left: el.scrollLeft }
      last = { x: e.clientX, t: performance.now(), v: 0 }
    }
    const move = (e: PointerEvent) => {
      if (!from) return
      if (!el.classList.contains("is-held")) {
        if (Math.abs(e.clientX - from.x) < 5) return
        el.classList.add("is-held")
        el.setPointerCapture(e.pointerId)
      }
      const now = performance.now()
      last = { x: e.clientX, t: now, v: (e.clientX - last.x) / Math.max(1, now - last.t) }
      el.scrollLeft = from.left - (e.clientX - from.x)
    }
    const up = () => {
      if (!from) return
      from = null
      if (!el.classList.contains("is-held")) return
      el.classList.remove("is-held")
      const speed = performance.now() - last.t > 80 ? 0 : last.v
      el.scrollBy({ left: -speed * 260, behavior: "smooth" })
    }
    const stop = (e: Event) => e.preventDefault()
    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    el.addEventListener("pointerleave", up)
    el.addEventListener("dragstart", stop)
    return () => {
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
      el.removeEventListener("pointerleave", up)
      el.removeEventListener("dragstart", stop)
    }
  }, [ref])
}

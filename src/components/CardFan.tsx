"use client"

import { Children, useEffect, useRef } from "react"
import { fanOffset, fanPose, type FanSpread } from "@/lib/fan"
import { cn } from "@/lib/utils"
import "./card-fan.css"

/** O nome só aparece na carta da frente nestas larguras; ver card-fan.css. */
const NARROW = "(max-width: 819px)"

function look(offset: number, spread: FanSpread, count: number) {
  const p = fanPose(offset, spread, count)
  return {
    transform: `translate(calc(${(p.x * 100).toFixed(2)}% * var(--open) * var(--spread)), calc(${(p.y * 100).toFixed(2)}% * var(--open))) rotate(calc(${p.turn.toFixed(2)}deg * var(--open))) scale(${p.scale.toFixed(4)})`,
    zIndex: String(100 - Math.round(Math.abs(offset) * 20)),
    opacity: p.alpha.toFixed(3),
    "--near": p.near.toFixed(3),
    "--right": p.right.toFixed(3),
  }
}

/** Cartas em leque. Puxar traz outra para a frente; tocar abre, e no celular
 *  uma carta de trás primeiro vem para a frente, onde o nome dela aparece. */
export function CardFan({ spread, front, label, className, children }: {
  spread: FanSpread
  /** Índice da carta que começa na frente. */
  front: number
  /** Sem nome, o leque é só enfeite. */
  label?: string
  className?: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLUListElement>(null)
  const cards = Children.toArray(children)
  const count = cards.length

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const slots = [...el.children] as HTMLElement[]
    let at = front
    let goal = front
    let speed = 0
    let frame = 0
    let hold: { x: number; y: number; at: number; lastX: number; lastT: number; pull: number } | null = null
    let dragged = false

    const paint = () => slots.forEach((slot, i) => {
      for (const [name, value] of Object.entries(look(fanOffset(i, at, count), spread, count))) {
        if (name.startsWith("--")) slot.style.setProperty(name, value)
        else slot.style[name as "transform"] = value
      }
    })

    // Mola até a carta escolhida; parada, não gasta nada.
    const run = () => {
      cancelAnimationFrame(frame)
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { at = goal; speed = 0; paint(); return }
      let last = performance.now()
      const tick = (now: number) => {
        const dt = Math.min((now - last) / 1000, 1 / 30)
        last = now
        speed += ((goal - at) * 150 - speed * 20) * dt
        at += speed * dt
        const settled = Math.abs(goal - at) < 0.002 && Math.abs(speed) < 0.02
        if (settled) { at = goal; speed = 0 }
        paint()
        if (!settled) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    const slotOf = (target: EventTarget | null) => slots.findIndex(s => s.contains(target as Node))
    const bring = (i: number) => { goal = Math.round(at + fanOffset(i, at, count)); run() }

    const down = (e: PointerEvent) => {
      dragged = false
      if (e.button !== 0 || !e.isPrimary) return
      hold = { x: e.clientX, y: e.clientY, at, lastX: e.clientX, lastT: e.timeStamp, pull: 0 }
    }
    const move = (e: PointerEvent) => {
      if (!hold || !e.isPrimary) return
      const dx = e.clientX - hold.x
      if (!dragged) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - hold.y)) return
        dragged = true
        cancelAnimationFrame(frame)
        speed = 0
        hold.x = e.clientX
        hold.at = at
        el.setPointerCapture(e.pointerId)
        el.classList.add("is-held")
        return
      }
      const step = slots[0].offsetWidth * spread[1][0]
      const dt = e.timeStamp - hold.lastT
      if (dt > 0) hold.pull = hold.pull * 0.6 + ((e.clientX - hold.lastX) / step / dt) * 0.4
      hold.lastX = e.clientX
      hold.lastT = e.timeStamp
      at = hold.at - dx / step
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(paint)
    }
    const up = (e: PointerEvent) => {
      if (!hold || !e.isPrimary) return
      const pull = e.timeStamp - hold.lastT > 90 ? 0 : hold.pull
      const from = Math.round(hold.at)
      hold = null
      if (!dragged) return
      el.classList.remove("is-held")
      goal = Math.min(from + 2, Math.max(from - 2, Math.round(at - pull * 170)))
      run()
    }
    const click = (e: MouseEvent) => {
      const i = slotOf(e.target)
      const behind = i >= 0 && Math.abs(fanOffset(i, at, count)) > 0.5
      if (!dragged && !(behind && window.matchMedia(NARROW).matches)) return
      e.preventDefault()
      e.stopPropagation()
      if (!dragged) bring(i)
    }
    const focus = (e: FocusEvent) => { if ((e.target as HTMLElement).matches(":focus-visible")) bring(slotOf(e.target)) }
    const still = (e: Event) => e.preventDefault()

    el.addEventListener("pointerdown", down)
    el.addEventListener("pointermove", move)
    el.addEventListener("pointerup", up)
    el.addEventListener("pointercancel", up)
    el.addEventListener("click", click, true)
    el.addEventListener("focusin", focus)
    el.addEventListener("dragstart", still)
    return () => {
      cancelAnimationFrame(frame)
      el.removeEventListener("pointerdown", down)
      el.removeEventListener("pointermove", move)
      el.removeEventListener("pointerup", up)
      el.removeEventListener("pointercancel", up)
      el.removeEventListener("click", click, true)
      el.removeEventListener("focusin", focus)
      el.removeEventListener("dragstart", still)
    }
  }, [count, front, spread])

  return (
    <ul ref={ref} className={cn("fan", className)} aria-label={label} aria-hidden={label ? undefined : true}>
      {cards.map((card, i) => (
        <li key={i} className="fan-slot" style={look(fanOffset(i, front, count), spread, count) as React.CSSProperties}>{card}</li>
      ))}
    </ul>
  )
}

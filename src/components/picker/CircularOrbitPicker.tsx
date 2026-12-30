"use client"

import { useEffect, useLayoutEffect, useMemo, useRef } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import "./circular-orbit-picker.css"

export type OrbitItem = {
  id: string
  label: string
  accent: string
  icon: LucideIcon
}

type Props<T extends OrbitItem> = {
  items: readonly T[]
  value: string
  onChange: (item: T) => void
  className?: string
}

const CYCLES = 3
const SCALE = [[0, 1], [1, 0.84], [2, 0.77], [3, 0.71], [4.5, 0.66]] as const
const ICON_OP = [[0, 1], [1, 0.72], [2, 0.5], [3, 0.3], [4, 0.09], [4.5, 0]] as const
const LABEL_OP = [[0, 1], [1, 0.66], [2, 0.45], [3, 0.25], [4, 0.09], [4.5, 0]] as const

function lerpStops(t: number, stops: readonly (readonly [number, number])[]) {
  const dist = Math.abs(t)
  if (dist <= stops[0][0]) return stops[0][1]
  for (let i = 1; i < stops.length; i++) {
    if (dist <= stops[i][0]) {
      const [t0, v0] = stops[i - 1]
      const [t1, v1] = stops[i]
      return v0 + (v1 - v0) * ((dist - t0) / (t1 - t0))
    }
  }
  return stops[stops.length - 1][1]
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3
}

export function CircularOrbitPicker<T extends OrbitItem>({
  items, value, onChange, className,
}: Props<T>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const guideRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([])
  const idleRefs = useRef<(HTMLSpanElement | null)[]>([])
  const onRefs = useRef<(HTMLSpanElement | null)[]>([])

  const geo = useRef({
    w: 390, h: 720, design: 390, snap: 76,
    iconR: 897, labelR: 987, cx: 1135, cy: 360,
    cardW: 70, cardH: 50, icon: 32, font: 16,
  })
  const scroll = useRef(0)
  const nearest = useRef(0)
  const drag = useRef({
    pointer: -1, y0: 0, x0: 0, s0: 0, armed: false, dragging: false, lastY: 0, lastT: 0, v: 0,
  })
  const raf = useRef(0)
  const snapRaf = useRef(0)
  const wheelTimer = useRef<number>(0)
  const suppressClick = useRef(false)
  const onChangeRef = useRef(onChange)
  const itemsRef = useRef(items)
  useLayoutEffect(() => {
    onChangeRef.current = onChange
    itemsRef.current = items
  })

  const n = items.length
  const virtual = useMemo(
    () => Array.from({ length: n * CYCLES }, (_, i) => ({
      key: `${items[i % n].id}-${i}`,
      item: items[i % n],
      logical: i % n,
      index: i,
    })),
    [items, n],
  )

  function measure() {
    const el = rootRef.current
    if (!el) return
    const w = el.clientWidth
    const h = el.clientHeight
    const design = Math.max(320, Math.min(w, h * 0.56))
    const snap = Math.max(76, Math.min(h * 0.13, design * 0.255))
    const iconR = 2.3 * design
    const labelR = 2.53 * design
    const selectedX = design * 0.61 + (w - design) / 2
    const cy = h * 0.5
    geo.current = {
      w, h, design, snap, iconR, labelR,
      cx: selectedX + iconR,
      cy,
      cardW: design * 0.18,
      cardH: design * 0.128,
      icon: design * 0.082,
      font: Math.max(16, Math.min(18, design * 0.046)),
    }
    const g = geo.current
    if (guideRef.current) {
      const size = g.iconR * 2
      guideRef.current.style.width = `${size}px`
      guideRef.current.style.height = `${size}px`
      guideRef.current.style.left = `${g.cx - g.iconR}px`
      guideRef.current.style.top = `${g.cy - g.iconR}px`
    }
    if (markerRef.current) {
      markerRef.current.style.width = `${g.design * 0.115}px`
      markerRef.current.style.height = `${Math.max(12, g.design * 0.038)}px`
      markerRef.current.style.left = `${(w - g.design) / 2 + g.design * 0.805}px`
      markerRef.current.style.top = `${g.cy}px`
    }
  }

  function paint(sy: number) {
    const g = geo.current
    const list = itemsRef.current
    if (!list.length) return

    for (let i = 0; i < virtual.length; i++) {
      const logical = i % n
      const offsetPx = i * g.snap - sy
      const dist = offsetPx / g.snap
      const angle = Math.PI - offsetPx / g.iconR
      const ix = g.cx + g.iconR * Math.cos(angle)
      const iy = g.cy + g.iconR * Math.sin(angle)
      const lx = g.cx + g.labelR * Math.cos(angle)
      const ly = g.cy + g.labelR * Math.sin(angle)
      const scale = lerpStops(dist, SCALE)
      const iOp = lerpStops(dist, ICON_OP)
      const lOp = lerpStops(dist, LABEL_OP)
      const rot = Math.max(-15, Math.min(15, dist * 3.2))
      const center = Math.max(0, 1 - Math.abs(dist))

      const card = cardRefs.current[i]
      if (card) {
        card.style.transform = `translate3d(${ix - g.cardW / 2}px, ${iy - g.cardH / 2}px, 0) scale(${scale})`
        card.style.opacity = `${iOp}`
        card.style.width = `${g.cardW}px`
        card.style.height = `${g.cardH}px`
        card.style.borderRadius = `${g.cardH / 2}px`
        card.style.outline = `${1.5 * center}px solid ${list[logical].accent}`
        card.style.outlineOffset = "0px"
        card.setAttribute("aria-selected", Math.abs(dist) < 0.5 ? "true" : "false")
        const svg = card.querySelector("svg")
        if (svg) {
          svg.setAttribute("width", String(g.icon))
          svg.setAttribute("height", String(g.icon))
        }
      }

      const lab = labelRefs.current[i]
      if (lab) {
        lab.style.transform = `translate3d(${lx}px, ${ly}px, 0) translate(-12%, -50%) rotate(${rot}deg)`
        lab.style.opacity = `${lOp}`
        lab.style.fontSize = `${g.font}px`
      }
      const idle = idleRefs.current[i]
      const on = onRefs.current[i]
      if (idle) idle.style.opacity = `${1 - center}`
      if (on) on.style.opacity = `${center}`
    }

    const idx = Math.round(sy / g.snap)
    const logical = ((idx % n) + n) % n
    if (logical !== nearest.current) {
      nearest.current = logical
      onChangeRef.current(list[logical])
    }
  }

  function clampScroll(v: number) {
    const { snap } = geo.current
    const min = n * snap * 0.35
    const max = n * snap * (CYCLES - 0.35)
    return Math.max(min, Math.min(max, v))
  }

  function recenterIfNeeded() {
    const { snap } = geo.current
    const cycle = n * snap
    if (scroll.current < cycle * 0.8) scroll.current += cycle
    else if (scroll.current > cycle * 2.2) scroll.current -= cycle
  }

  function snapTo(target: number, withMotion: boolean) {
    cancelAnimationFrame(snapRaf.current)
    const dest = Math.round(target / geo.current.snap) * geo.current.snap
    if (!withMotion) {
      scroll.current = dest
      recenterIfNeeded()
      paint(scroll.current)
      return
    }
    const start = scroll.current
    const t0 = performance.now()
    const dur = 280
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur)
      scroll.current = start + (dest - start) * easeOutCubic(t)
      paint(scroll.current)
      if (t < 1) snapRaf.current = requestAnimationFrame(step)
      else {
        scroll.current = dest
        recenterIfNeeded()
        paint(scroll.current)
      }
    }
    snapRaf.current = requestAnimationFrame(step)
  }

  function schedulePaint() {
    if (raf.current) return
    raf.current = requestAnimationFrame(() => {
      raf.current = 0
      paint(scroll.current)
    })
  }

  function indexForValue(id: string) {
    const i = items.findIndex(item => item.id === id)
    return i < 0 ? 0 : i
  }

  useEffect(() => {
    measure()
    const start = n * geo.current.snap + indexForValue(value) * geo.current.snap
    scroll.current = start
    nearest.current = indexForValue(value)
    paint(start)
    const ro = new ResizeObserver(() => {
      const index = scroll.current / geo.current.snap
      measure()
      scroll.current = index * geo.current.snap
      paint(scroll.current)
    })
    if (rootRef.current) ro.observe(rootRef.current)
    const node = rootRef.current
    function wheelNative(ev: WheelEvent) {
      ev.preventDefault()
      cancelAnimationFrame(snapRaf.current)
      scroll.current = clampScroll(scroll.current + ev.deltaY)
      schedulePaint()
      window.clearTimeout(wheelTimer.current)
      wheelTimer.current = window.setTimeout(() => snapTo(scroll.current, true), 90)
    }
    node?.addEventListener("wheel", wheelNative, { passive: false })
    return () => {
      ro.disconnect()
      node?.removeEventListener("wheel", wheelNative)
      cancelAnimationFrame(raf.current)
      cancelAnimationFrame(snapRaf.current)
    }
    // mount geometry only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n])

  function onPointerDown(e: React.PointerEvent) {
    if (e.pointerType === "mouse" && e.button !== 0) return
    drag.current = {
      pointer: e.pointerId, y0: e.clientY, x0: e.clientX, s0: scroll.current,
      armed: true, dragging: false, lastY: e.clientY, lastT: performance.now(), v: 0,
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current
    if (d.pointer !== e.pointerId || !d.armed) return
    const dy = e.clientY - d.y0
    const dx = e.clientX - d.x0
    if (!d.dragging) {
      if (Math.abs(dy) < 5) return
      if (Math.abs(dy) <= Math.abs(dx)) return
      d.dragging = true
      rootRef.current?.classList.add("is-dragging")
      rootRef.current?.setPointerCapture(e.pointerId)
    }
    const now = performance.now()
    const dt = Math.max(8, now - d.lastT)
    d.v = (e.clientY - d.lastY) / dt
    d.lastY = e.clientY
    d.lastT = now
    scroll.current = clampScroll(d.s0 - dy)
    schedulePaint()
  }

  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current
    if (d.pointer !== e.pointerId) return
    const wasDrag = d.dragging
    d.armed = false
    d.dragging = false
    d.pointer = -1
    rootRef.current?.classList.remove("is-dragging")
    if (!wasDrag) return
    e.preventDefault()
    suppressClick.current = true
    window.setTimeout(() => { suppressClick.current = false }, 80)
    const projected = scroll.current - d.v * 180
    snapTo(clampScroll(projected), true)
  }

  function selectIndex(logical: number, fromClick: boolean) {
    if (fromClick && (drag.current.dragging || suppressClick.current)) return
    const { snap } = geo.current
    const current = Math.round(scroll.current / snap)
    let dest = current
    let best = 99
    for (let c = 0; c < CYCLES; c++) {
      const idx = c * n + logical
      const delta = Math.abs(idx - current)
      if (delta < best) {
        best = delta
        dest = idx
      }
    }
    snapTo(dest * snap, true)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      snapTo(scroll.current + geo.current.snap, true)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      snapTo(scroll.current - geo.current.snap, true)
    }
  }

  return (
    <div
      ref={rootRef}
      className={cn("orbit-root", className)}
      role="listbox"
      aria-label="Categorias da Bíblia"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="orbit-stage" aria-hidden={false}>
        <div ref={guideRef} className="orbit-guide" aria-hidden />
        <div ref={markerRef} className="orbit-marker" aria-hidden />

        {virtual.map((row, i) => {
          const Icon = row.item.icon
          return (
            <button
              key={`c-${row.key}`}
              ref={el => { cardRefs.current[i] = el }}
              type="button"
              role="option"
              aria-label={`Selecionar ${row.item.label}`}
              aria-selected={row.item.id === value}
              className="orbit-card"
              style={{ color: row.item.accent }}
              onClick={() => selectIndex(row.logical, true)}
            >
              <Icon strokeWidth={1.5} />
            </button>
          )
        })}

        {virtual.map((row, i) => (
          <button
            key={`l-${row.key}`}
            ref={el => { labelRefs.current[i] = el }}
            type="button"
            className="orbit-label"
            aria-label={`Selecionar ${row.item.label}`}
            onClick={() => selectIndex(row.logical, true)}
          >
            <span ref={el => { idleRefs.current[i] = el }} className="orbit-label-idle">
              {row.item.label}
            </span>
            <span ref={el => { onRefs.current[i] = el }} className="orbit-label-on">
              {row.item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

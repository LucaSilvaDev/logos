"use client"

import {
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import Link from "next/link"
import {
  D,
  F0,
  K,
  cxOf,
  skinPath,
  type LiquidGeom,
} from "./engine"
import "./liquid-dock.css"

export type LiquidTab = {
  id: string
  label: string
  acc: string
  icon: ReactNode
  href?: string
}

type LiquidDockProps = {
  tabs: LiquidTab[]
  activeId: string
  geom: LiquidGeom
  onSelect: (id: string) => void
  className?: string
  variant?: "primary" | "more"
}

export function LiquidDock({
  tabs,
  activeId,
  geom,
  onSelect,
  className = "",
  variant = "primary",
}: LiquidDockProps) {
  const rawId = useId().replace(/:/g, "")
  const rootRef = useRef<HTMLElement>(null)
  const skinRef = useRef<SVGPathElement>(null)
  const beadRef = useRef<HTMLSpanElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const glowRef = useRef<HTMLSpanElement>(null)
  const activeRef = useRef(activeId)
  activeRef.current = activeId

  const activeIndex = tabs.findIndex((t) => t.id === activeId)
  const safeIndex = activeIndex < 0 ? 0 : activeIndex
  const active = tabs[safeIndex] ?? tabs[0]
  const half = geom.bead / 2

  useEffect(() => {
    const skin = skinRef.current
    const bead = beadRef.current
    const label = labelRef.current
    const glow = glowRef.current
    if (!skin || !bead || !label) return undefined

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")
    const indexOf = () => {
      const i = tabs.findIndex((t) => t.id === activeRef.current)
      return i < 0 ? 0 : i
    }
    let x = cxOf(geom, indexOf())
    let v = 0
    let last = performance.now()
    let raf = 0
    let running = true

    const paint = () => {
      const lean = Math.max(-1, Math.min(1, v / 700))
      const fL = Math.max(4, F0 * (1 + 0.8 * lean))
      const fR = Math.max(4, F0 * (1 - 0.5 * lean))
      skin.setAttribute("d", skinPath(geom, x, fL, fR))
      bead.style.transform = `translateX(${x}px)`
      label.style.transform = `translateX(${x}px) translateX(-50%)`
      if (glow) glow.style.transform = `translateX(${x - geom.W / 2}px)`
    }

    const loop = (now: number) => {
      if (!running) return
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      const target = cxOf(geom, indexOf())
      if (reduced.matches) {
        x = target
        v = 0
      } else {
        v += ((target - x) * K - v * D) * dt
        x += v * dt
        if (Math.abs(target - x) < 0.08 && Math.abs(v) < 0.8) {
          x = target
          v = 0
        }
      }
      paint()
      raf = requestAnimationFrame(loop)
    }

    paint()
    raf = requestAnimationFrame(loop)
    return () => {
      running = false
      cancelAnimationFrame(raf)
    }
  }, [geom.W, geom.H, geom.C, geom.R, geom.COL, geom.PAD, tabs.length])

  function onKey(e: KeyboardEvent<HTMLElement>) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    const dir = e.key === "ArrowRight" ? 1 : -1
    const from = safeIndex
    const next = (from + dir + tabs.length) % tabs.length
    onSelect(tabs[next].id)
  }

  return (
    <nav
      ref={rootRef}
      className={`ldock${variant === "more" ? " is-more" : ""}${className ? ` ${className}` : ""}`}
      aria-label={variant === "more" ? undefined : "Principal"}
      style={{
        width: geom.W,
        height: geom.H,
        ["--acc" as string]: active.acc,
      }}
      onKeyDown={onKey}
    >
      <span className="ldock__glow" ref={glowRef} aria-hidden />
      <svg
        className="ldock__skin"
        width={geom.W}
        height={geom.H}
        viewBox={`0 0 ${geom.W} ${geom.H}`}
        overflow="visible"
        aria-hidden
      >
        <defs>
          <linearGradient id={`ldock-skin-${rawId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#15111f" />
            <stop offset="1" stopColor="#0c0a14" />
          </linearGradient>
        </defs>
        <path
          ref={skinRef}
          fill={`url(#ldock-skin-${rawId})`}
          stroke="rgba(255,255,255,.2)"
          strokeWidth="1"
        />
      </svg>

      <span
        className="ldock__bead"
        ref={beadRef}
        style={{
          width: geom.bead,
          height: geom.bead,
          top: -half + 4,
          marginLeft: -half,
        }}
      >
        {active.icon}
      </span>
      <span
        className="ldock__label"
        ref={labelRef}
        style={{ top: geom.H - 14 }}
      >
        {active.label}
      </span>

      {tabs.map((tab, i) => {
        const isActive = Boolean(activeId) && tab.id === activeId
        const style = {
          left: geom.PAD + geom.COL * i,
          width: geom.COL,
          height: geom.H,
        }
        const cls = `ldock__hit${isActive ? " is-active" : ""}`
        if (tab.href) {
          return (
            <Link
              key={tab.id}
              href={tab.href}
              className={cls}
              style={style}
              aria-label={tab.label}
              aria-current={isActive ? "page" : undefined}
              onClick={() => onSelect(tab.id)}
            >
              <span className="ldock__ico" aria-hidden>
                {tab.icon}
              </span>
            </Link>
          )
        }
        return (
          <button
            key={tab.id}
            type="button"
            className={cls}
            style={style}
            aria-label={tab.label}
            aria-pressed={isActive}
            onClick={() => onSelect(tab.id)}
          >
            <span className="ldock__ico" aria-hidden>
              {tab.icon}
            </span>
          </button>
        )
      })}
    </nav>
  )
}

"use client"

import { useState } from "react"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import "./dock.css"

export interface DockTab {
  label: string
  icon: LucideIcon
  accent: string
  /** Sem endereço, a aba só avisa que foi tocada. */
  href?: string
}

/** Cápsula de vidro fosco: a aba aberta é uma pílula com nome, as outras são bolinhas. */
export function LiquidDock({ tabs, active, expanded, onSelect }: {
  tabs: readonly DockTab[]
  active: number
  expanded: boolean
  onSelect: (index: number) => void
}) {
  // Para que lado a pílula vai: a ponta da frente corre e a de trás estica.
  const [trip, setTrip] = useState({ at: active, dir: "right" })
  if (trip.at !== active) setTrip({ at: active, dir: active > trip.at ? "right" : "left" })

  return (
    <nav
      className="dock" aria-label="Principal" data-dir={trip.dir}
      style={{ "--acc": tabs[active].accent, "--at": active, "--last": tabs.length - 1 } as React.CSSProperties}
    >
      <span className="dock-glass" aria-hidden />
      <span className="dock-edge" aria-hidden />
      <span className="dock-shine" aria-hidden />
      <span className="dock-pill" aria-hidden />

      {tabs.map((t, i) => {
        const Icon = t.icon
        const common = {
          className: "dock-hit",
          "aria-label": t.label,
          "aria-current": i === active ? "page" as const : undefined,
          style: { "--i": i, "--after": i > active ? 1 : 0 } as React.CSSProperties,
          onClick: () => onSelect(i),
        }
        const inside = <><Icon aria-hidden /><span className="dock-name" aria-hidden>{t.label}</span></>
        return t.href
          ? <Link key={t.label} href={t.href} {...common}>{inside}</Link>
          : <button key={t.label} type="button" {...common} aria-expanded={expanded}>{inside}</button>
      })}
    </nav>
  )
}

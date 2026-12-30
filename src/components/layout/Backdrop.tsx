"use client"

import { useEffect, useRef } from "react"

/** A foto escolhida atrás de tudo: nítida em "photo", "book" e "day"; nas outras, desfocada no escuro, com a luz onde está o que importa. */
export function Backdrop({ view }: { view: "photo" | "blur" | "day" | "book" | "page" }) {
  const ref = useRef<HTMLDivElement>(null)

  // A foto acompanha o ponteiro de leve. Só com mouse, e só onde ela está nítida.
  useEffect(() => {
    if (view === "blur" || view === "page" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return
    const follow = (e: PointerEvent) => {
      ref.current?.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3))
      ref.current?.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3))
    }
    window.addEventListener("pointermove", follow, { passive: true })
    return () => window.removeEventListener("pointermove", follow)
  }, [view])

  return <div ref={ref} className="back" data-view={view} aria-hidden><div className="sky" /></div>
}

"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useDragScroll } from "@/hooks/useDragScroll"
import { cn } from "@/lib/utils"

/** Fileira que se arrasta com o dedo, o mouse, as setas ou os botões. Cada filho é um <li>. */
export function Reel({ title, lead, label, className, children }: {
  /** Título da seção, ao lado dos botões. */
  title?: string
  /** No lugar do título, qualquer outra coisa ao lado dos botões. */
  lead?: React.ReactNode
  label?: string
  className?: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  useDragScroll(ref)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => {
      const start = el.scrollLeft < 8
      const end = el.scrollLeft > el.scrollWidth - el.clientWidth - 8
      setEdge(e => (e.start === start && e.end === end ? e : { start, end }))
    }
    read()
    el.addEventListener("scroll", read, { passive: true })
    const observer = new ResizeObserver(read)
    observer.observe(el)
    return () => { el.removeEventListener("scroll", read); observer.disconnect() }
  }, [])

  const push = (dir: 1 | -1) => {
    const el = ref.current
    el?.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.62), behavior: "smooth" })
  }

  return (
    <div className={className}>
      <div className={cn("mb-4 flex items-end justify-between gap-4", !title && !lead && "justify-end")}>
        {title ? <h2 className="section-title">{title}</h2> : lead}
        <div className={cn("flex shrink-0 gap-2", edge.start && edge.end && "invisible")}>
          <button type="button" className="round" aria-label="Voltar na fileira" disabled={edge.start} onClick={() => push(-1)}><ChevronLeft aria-hidden /></button>
          <button type="button" className="round" aria-label="Avançar na fileira" disabled={edge.end} onClick={() => push(1)}><ChevronRight aria-hidden /></button>
        </div>
      </div>
      <ul ref={ref} className="reel" tabIndex={0} aria-label={label ?? title}>{children}</ul>
    </div>
  )
}

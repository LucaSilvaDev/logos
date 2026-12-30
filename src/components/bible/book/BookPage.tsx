"use client"

import { memo, useLayoutEffect, useRef } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ApiError, Verse } from "@/lib/bible-reader"

/** Medidas da folha, em px inteiros: frações acumulam desvio entre colunas. */
export interface Sheet {
  spread: boolean
  pageW: number
  pageH: number
  textW: number
  textH: number
  font: number
}

export const COLUMN_GAP = 64

/** Onde cada versículo cai: [primeira página, última página], e a que altura ele termina em cada uma ("versículo:página"). */
export interface Metrics {
  sig: string
  count: number
  ranges: Map<number, [number, number]>
  feet: Map<string, number>
}

export interface ChapterRef {
  bookId: string
  bookName: string
  chapter: number
}

export interface PageMarks {
  highlighted: Record<string, string>
  bookmarked: Record<string, boolean>
  verseNotes: Record<string, { id: string; text: string }>
  selected: Set<number> | null
  landing: { verse: number; label: string | null } | null
  isRead: boolean
  readSaving: boolean
}

export interface PageActions {
  onVerse: (verse: number) => void
  onPickBook: () => void
  onPickChapter: () => void
  onToggleRead: () => void
  onForward: () => void
  onRetry: () => void
  /** O que se abre embaixo do versículo escolhido. */
  tools?: React.ReactNode
}

const ERRORS: Record<Exclude<ApiError, null>, { title: string; body: string }> = {
  ERROR:         { title: "Este capítulo não abriu.", body: "O texto não chegou do servidor. Tente de novo ou escolha outra versão." },
  OFFLINE:       { title: "Você está sem internet.", body: "Capítulos que você já leu continuam disponíveis. Este precisa de conexão na primeira vez." },
  RATE_LIMIT:    { title: "Muitos capítulos em pouco tempo.", body: "Espere um minuto e tente de novo." },
  NOT_LICENSED:  { title: "Esta versão não tem este livro.", body: "Escolha outra versão para continuar a leitura." },
  AUTH_REQUIRED: { title: "Esta versão está indisponível.", body: "Escolha outra versão para continuar a leitura." },
}

/** A cápsula de ações aberta embaixo de um versículo desta página. */
export interface Touch { verse: number; top: number; gap: number; up: number }

interface FlowProps {
  touch?: Touch | null
  /** O nome do capítulo no alto da primeira página, quando ele não está fora do livro. */
  opening: boolean
  at: ChapterRef
  verses: Verse[]
  nextLabel: string | null
  marks?: PageMarks
  actions?: PageActions
  /** Página visível; undefined na medição. */
  page?: number
  metrics?: Metrics
}

// O capítulo inteiro corre em colunas do tamanho da página; cada folha mostra
// uma coluna. O navegador quebra as linhas, então nenhum versículo é cortado.
function ChapterFlow({ opening, at, verses, nextLabel, marks, actions, page, metrics, touch }: FlowProps) {
  const prefix = `${at.bookId}-${at.chapter}-`
  const lowered = touch ? { transform: `translateY(${touch.gap}px)` } : undefined
  return (
    <>
      {opening && (
        <div className="bk-opening">
          <button type="button" className="bk-opening-book" onClick={actions?.onPickBook} tabIndex={page === 0 ? 0 : -1}>
            {at.bookName}
          </button>
          <button type="button" className="bk-opening-chapter" onClick={actions?.onPickChapter} tabIndex={page === 0 ? 0 : -1} aria-label={`Capítulo ${at.chapter}. Escolher outro capítulo`}>
            {at.chapter}
          </button>
        </div>
      )}

      {verses.map(v => {
        const range = metrics?.ranges.get(v.number)
        const away = page !== undefined && !!range && (page < range[0] || page > range[1])
        const hl = marks?.highlighted[prefix + v.number]
        const note = marks?.verseNotes[prefix + v.number]
        const landing = marks?.landing?.verse === v.number ? marks.landing : null
        return (
          <div
            key={v.number}
            data-verse={v.number}
            role="button"
            tabIndex={!away && range?.[0] === page ? 0 : -1}
            aria-pressed={marks?.selected?.has(v.number) ?? false}
            className={cn("bk-verse", away && "is-away", marks?.selected?.has(v.number) && "is-selected", marks?.selected?.has(v.number) && hl && `ink-${hl}`, landing && "is-landing")}
            style={touch && v.number > touch.verse ? lowered : undefined}
          >
            {v.heading && <span className="bk-heading">{v.heading}</span>}
            {landing?.label && range?.[0] === page && <span className="bk-landing">{landing.label}</span>}
            <span className="bk-verse-line">
              <sup className="bk-num">{v.endNumber && v.endNumber !== v.number ? `${v.number}–${v.endNumber}` : v.number}</sup>
              <span className={cn("bk-verse-text", hl && `verse-hl hl-${hl}`)}>{v.text}</span>
              {note && <span className="bk-note" role="img" aria-label="Tem nota" />}
            </span>
          </div>
        )
      })}

      <div className="bk-end" style={lowered}>
        <button
          type="button"
          onClick={actions?.onToggleRead}
          disabled={marks?.readSaving}
          aria-pressed={marks?.isRead ?? false}
          tabIndex={metrics && page === metrics.count - 1 ? 0 : -1}
          className={cn("bk-read", marks?.isRead && "is-on")}
        >
          <span className="bk-read-box">{marks?.isRead && <Check strokeWidth={3} aria-hidden />}</span>
          {marks?.isRead ? "Capítulo lido" : "Marcar como lido"}
        </button>
        {nextLabel && (
          <button type="button" className="bk-forward" onClick={actions?.onForward} tabIndex={metrics && page === metrics.count - 1 ? 0 : -1}>
            Continuar em {nextLabel}
          </button>
        )}
      </div>
    </>
  )
}

/** Cópia invisível do capítulo, só para saber em que página cada versículo cai. */
export function ChapterMeasure({ id, sig, onMeasure, ...flow }: FlowProps & {
  id: string
  sig: string
  onMeasure: (id: string, metrics: Metrics) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const left = el.getBoundingClientRect().left
    const column = el.clientWidth + COLUMN_GAP
    const pageOf = (r: DOMRect) => Math.max(0, Math.floor((r.left - left + 2) / column))
    const top = el.getBoundingClientRect().top
    const ranges: Metrics["ranges"] = new Map()
    const feet: Metrics["feet"] = new Map()
    for (const row of el.querySelectorAll<HTMLElement>("[data-verse]")) {
      const rects = row.querySelector(".bk-verse-line")!.getClientRects()
      if (!rects.length) continue
      const verse = Number(row.dataset.verse)
      ranges.set(verse, [pageOf(rects[0]), pageOf(rects[rects.length - 1])])
      for (const r of rects) {
        const key = `${verse}:${pageOf(r)}`
        feet.set(key, Math.max(feet.get(key) ?? 0, r.bottom - top))
      }
    }
    const end = el.lastElementChild!.getBoundingClientRect()
    onMeasure(id, { sig, count: pageOf(end) + 1, ranges, feet })
  }, [id, sig, flow.verses, onMeasure])
  return (
    <div className="bk-measure" aria-hidden inert>
      <div ref={ref} className="bk-flow"><ChapterFlow {...flow} /></div>
    </div>
  )
}

export type PageView =
  | { kind: "text"; at: ChapterRef; page: number; verses: Verse[]; metrics?: Metrics; nextLabel: string | null; marks: PageMarks; touch: Touch | null }
  | { kind: "waiting"; at: ChapterRef; error: ApiError }
  | { kind: "blank" }

export const BookPage = memo(function BookPage({ view, side, actions, opening }: {
  view: PageView
  side: "left" | "right" | "single"
  actions: PageActions
  opening: boolean
}) {
  if (view.kind === "blank") return <div className="bk-page" data-side={side} />

  if (view.kind === "waiting") {
    const error = view.error && ERRORS[view.error]
    return (
      <div className="bk-page" data-side={side}>
        <div className="bk-body">
          {opening && side !== "right" && (
            <div className="bk-opening">
              <button type="button" className="bk-opening-book" onClick={actions.onPickBook}>{view.at.bookName}</button>
              <button type="button" className="bk-opening-chapter" onClick={actions.onPickChapter} aria-label={`Capítulo ${view.at.chapter}. Escolher outro capítulo`}>{view.at.chapter}</button>
            </div>
          )}
          {error && side !== "right" && (
            <div className="bk-error" role="alert">
              <p className="bk-error-title">{error.title}</p>
              <p>{error.body}</p>
              <button type="button" className="bk-read" onClick={actions.onRetry}>Tentar de novo</button>
            </div>
          )}
          {!error && <div className="bk-lines" role="status" aria-label="Abrindo o capítulo" />}
        </div>
      </div>
    )
  }

  const { at, page, verses, metrics, marks, nextLabel, touch } = view
  const prefix = `${at.bookId}-${at.chapter}-`
  const marked = verses.some(v => marks.bookmarked[prefix + v.number] && metrics?.ranges.get(v.number)?.[0] === page)

  return (
    <div className={cn("bk-page", touch && "is-touched")} data-side={side}>
      {marked && <span className="bk-ribbon" role="img" aria-label="Página com marcador" />}
      <div className="bk-body">
        <div className="bk-lift" style={touch?.up ? { transform: `translateY(${-touch.up}px)` } : undefined}>
          <div className="bk-flow" style={{ transform: `translateX(calc(${-page} * (var(--text-w) + ${COLUMN_GAP}px)))` }}>
            <ChapterFlow opening={opening} at={at} verses={verses} nextLabel={nextLabel} marks={marks} actions={actions} page={page} metrics={metrics} touch={touch} />
          </div>
        </div>
      </div>
      {touch && <div key={touch.verse} className="bk-touch" style={{ "--at": `${touch.top}px` } as React.CSSProperties}>{actions.tools}</div>}
      <div className="bk-foot" aria-hidden>{metrics && page + 1}</div>
    </div>
  )
})

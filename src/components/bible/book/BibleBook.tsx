"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { BOOKS } from "@/lib/reading-plan"
import { BOOK_MAP, chapterKey, chapterOrder, stepChapter, type FontSize } from "@/lib/bible-reader"
import { computeFold, shouldCommit, toPolygon, type Corner, type Point, type Shade } from "@/lib/page-fold"
import { readSavedVerse, saveVerse } from "@/lib/saved-verse"
import { toolsPlace } from "@/lib/verse-tools"
import type { BiblePageState } from "@/hooks/useBiblePage"
import {
  BookPage, ChapterMeasure,
  type Metrics, type PageActions, type PageMarks, type PageView, type Sheet, type Touch,
} from "./BookPage"
import { Curl, curlOf } from "./Curl"
import "./book.css"

type Dir = 1 | -1

/** Um lugar no livro. A página só vale para a medida (sig) em que foi contada;
 *  se o tamanho da folha ou da letra mudar, o versículo diz onde reabrir. */
interface Spot {
  bookId: string
  chapter: number
  at: "end" | { page: number; verse: number; sig: string }
}

interface Turn {
  dir: Dir
  corner: Corner
  from: Spot
  to: Spot
}

const startOf = (bookId: string, chapter: number, verse = 1): Spot =>
  ({ bookId, chapter, at: { page: verse > 1 ? -1 : 0, verse, sig: "" } })

const FONT_PX: Record<FontSize, [single: number, spread: number]> = { sm: [16, 17], md: [18, 19], lg: [21, 22] }
const PEEK = 30
const clamp = (min: number, n: number, max: number) => Math.round(Math.max(min, Math.min(n, max)))

/** Com título, ele ocupa o alto da sala e o livro fica com o resto. */
function measureSheet(width: number, room: number, fontSize: FontSize, title: "none" | "small" | "big"): Sheet & { head: number } {
  const wide = width >= 860
  const head = title === "none" ? 0 : title === "small" ? 60 : wide ? clamp(112, room * 0.232, 196) : clamp(68, room * 0.11, 92)
  const height = room - head
  const spread = wide && width > height * 1.1
  const pageH = Math.floor(Math.min(height - 8, 820))
  const pageW = Math.floor(spread ? Math.min((width - 104) / 2, pageH * (head ? 0.87 : 0.8), head ? 640 : 590) : Math.min(width - 24, 620))
  const padX = spread ? (pageW < 470 ? 40 : 54) : pageW < 420 ? 26 : 44
  const [single, double] = FONT_PX[fontSize]
  return {
    head, spread, pageW, pageH,
    textW: pageW - padX * 2,
    textH: pageH - (spread ? 48 + 58 : 34 + 52),
    font: spread ? double : single,
  }
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
const easeOut = (t: number) => 1 - (1 - t) ** 3

type Props = Pick<BiblePageState,
  "book" | "chapter" | "chapters" | "errors" | "fontSize" | "landingVerse" |
  "highlighted" | "bookmarked" | "verseNotes" | "selectedVerses" | "toggleVerse" |
  "readChapters" | "readSaving" | "toggleRead" | "retry" | "goTo" |
  "setShowBookModal" | "setShowChapterModal" | "overlayOpen"
> & {
  version: string
  /** A cápsula de ações. Sem ela, tocar num versículo não abre espaço na página. */
  tools?: React.ReactNode
  clearVerses?: () => void
  /** O título e as ferramentas, em cima do livro. Sem eles, o nome do capítulo abre a primeira página. */
  head?: (compact: boolean) => React.ReactNode
  focusMode?: boolean
  /** Amostra na página inicial: um capítulo só, sem guardar lugar e sem prender a rolagem da página. */
  sample?: boolean
}

const noChapter = () => null

export function BibleBook(props: Props) {
  const { book, chapter, version, chapters, errors, fontSize, landingVerse, goTo, toggleVerse, clearVerses, head, focusMode, sample = false } = props
  const title = !head ? "none" : focusMode ? "small" : "big"
  const chapterBeside = sample ? noChapter : stepChapter

  // ── Folha ─────────────────────────────────────────────────────────────────
  const roomRef = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState<{ w: number; h: number } | null>(null)
  const [fonts, setFonts] = useState(0)

  useLayoutEffect(() => {
    const el = roomRef.current
    if (!el) return
    const read = () => setRoom(prev => {
      const w = el.clientWidth
      const h = el.clientHeight
      return prev?.w === w && prev.h === h ? prev : { w, h }
    })
    read()
    const observer = new ResizeObserver(read)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let active = true
    void document.fonts.ready.then(() => { if (active) setFonts(1) })
    return () => { active = false }
  }, [])

  const sheet = useMemo(() => (room ? measureSheet(room.w, room.h, fontSize, title) : null), [room, fontSize, title])
  const sig = sheet ? `${version}|${sheet.textW}|${sheet.textH}|${sheet.font}|${fonts}` : ""

  // ── Posição ───────────────────────────────────────────────────────────────
  const [landing, setLanding] = useState<PageMarks["landing"]>(() => {
    if (landingVerse) return { verse: landingVerse, label: null }
    const saved = sample ? null : readSavedVerse()
    return saved && saved.bookId === book.id && saved.chapter === chapter && saved.verse > 1
      ? { verse: saved.verse, label: "Você parou aqui" }
      : null
  })
  const [spot, setSpot] = useState<Spot>(() => startOf(book.id, chapter, landing?.verse))
  const [turn, setTurn] = useState<Turn | null>(null)
  const [measured, setMeasured] = useState<Record<string, Metrics>>({})

  useEffect(() => {
    if (!landing) return
    const t = setTimeout(() => setLanding(null), 7000)
    return () => clearTimeout(t)
  }, [landing])

  const onMeasure = useCallback((id: string, m: Metrics) => {
    setMeasured(prev => ({ ...prev, [id]: m }))
  }, [])

  const metricsOf = (s: Spot): Metrics | undefined => {
    const m = measured[chapterKey(s.bookId, s.chapter, version)]
    return m?.sig === sig ? m : undefined
  }

  const step = sheet?.spread ? 2 : 1

  function pageOf(s: Spot): number {
    const m = metricsOf(s)
    let page: number
    if (s.at === "end") page = m ? m.count - 1 : 0
    else if (s.at.page === 0) page = 0
    else if (s.at.sig === sig) page = s.at.page
    else page = m?.ranges.get(s.at.verse)?.[0] ?? 0
    return page - (page % step)
  }

  function spotAt(s: Spot, page: number): Spot {
    let verse = 1
    for (const [n, [, last]] of metricsOf(s)?.ranges ?? []) {
      if (last >= page) { verse = n; break }
    }
    return { ...s, at: { page, verse, sig } }
  }

  function neighbour(s: Spot, dir: Dir): Spot | null {
    const m = metricsOf(s)
    const page = pageOf(s)
    if (dir === 1 && m && page + step < m.count) return spotAt(s, page + step)
    if (dir === -1 && page - step >= 0) return spotAt(s, page - step)
    const next = chapterBeside(s.bookId, s.chapter, dir)
    if (!next) return null
    return dir === 1
      ? startOf(next.book.id, next.chapter)
      : { bookId: next.book.id, chapter: next.chapter, at: "end" }
  }

  // ── Virada ────────────────────────────────────────────────────────────────
  // O dedo move a folha a cada quadro, então o desenho vai direto ao DOM; o
  // React só entra no começo e no fim.
  const live = useRef({
    turn: null as Turn | null,
    spot,
    point: { x: 0, y: 0 } as Point,
    frame: 0,
    peeking: false,
    /** Para onde a folha vai quando soltam: se algo a interrompe no caminho, é ali que ela para. */
    goal: false,
    suppressClick: false,
  })
  const frontRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLDivElement>(null)
  const underRef = useRef<HTMLDivElement>(null)

  function paint() {
    const { turn: t, point } = live.current
    const front = frontRef.current
    const back = backRef.current
    const under = underRef.current
    if (!t || !sheet || !front || !back || !under) return
    const fold = computeFold(point, sheet.pageW, sheet.pageH, t.corner)
    if (!fold) {
      front.style.clipPath = "none"
      back.style.visibility = "hidden"
      under.style.opacity = "0"
      return
    }
    const shade = (el: HTMLElement, s: Shade) => {
      el.style.setProperty("--fold-angle", `${s.angle.toFixed(2)}deg`)
      el.style.setProperty("--fold-at", `${s.at.toFixed(1)}px`)
    }
    front.style.clipPath = toPolygon(fold.front)
    back.style.visibility = "visible"
    back.style.transform = `matrix(${fold.matrix.map(n => n.toFixed(5)).join(",")})`
    back.style.clipPath = toPolygon(fold.back)
    shade(back, fold.backShade)
    shade(under, fold.underShade)
    under.style.opacity = String(Math.min(1, (1 - fold.progress) * 1.6))
  }

  useLayoutEffect(paint)

  function restPoint(dir: Dir, corner: Corner, turned: boolean): Point {
    const { pageW, pageH, spread } = sheet!
    const flat = { x: (dir === 1) === turned ? -pageW : pageW, y: corner === "bottom" ? pageH : 0 }
    if (corner === "top" || dir === -1 || turned) return flat
    // Parada, a próxima folha já está com o canto levantado.
    const lift = curlOf(spread)
    return { x: flat.x - lift.x, y: flat.y - lift.y }
  }

  function animate(to: Point, ms: number, ease: (t: number) => number, lift: number, done?: () => void) {
    const l = live.current
    cancelAnimationFrame(l.frame)
    const from = l.point
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms))
      const k = ease(t)
      l.point = {
        x: from.x + (to.x - from.x) * k,
        y: from.y + (to.y - from.y) * k + lift * Math.sin(Math.PI * k),
      }
      paint()
      if (t < 1) l.frame = requestAnimationFrame(tick)
      else done?.()
    }
    l.frame = requestAnimationFrame(tick)
  }

  function begin(dir: Dir, corner: Corner, to = neighbour(live.current.spot, dir)): boolean {
    if (!to || !sheet) return false
    const next: Turn = { dir, corner, from: live.current.spot, to }
    live.current.turn = next
    live.current.goal = false
    live.current.point = restPoint(dir, corner, false)
    setTurn(next)
    return true
  }

  function settle(commit: boolean) {
    const l = live.current
    cancelAnimationFrame(l.frame)
    const t = l.turn
    if (!t) return
    l.turn = null
    l.peeking = false
    setTurn(null)
    if (!commit) return
    l.spot = t.to
    setSpot(t.to)
    clearVerses?.()
    if (t.to.bookId !== book.id || t.to.chapter !== chapter) goTo(t.to.bookId, t.to.chapter)
  }

  function finish(commit: boolean, ease = easeOut, full = 460) {
    const { turn: t, point } = live.current
    if (!t || !sheet) return
    if (reducedMotion()) { settle(commit); return }
    const to = restPoint(t.dir, t.corner, commit)
    const share = Math.abs(to.x - point.x) / (2 * sheet.pageW)
    const lift = ease === easeInOut ? (t.corner === "bottom" ? -1 : 1) * sheet.pageH * 0.13 : 0
    live.current.peeking = false
    live.current.goal = commit
    animate(to, Math.max(160, full * Math.sqrt(share)), ease, lift, () => settle(commit))
  }

  function go(dir: Dir, corner: Corner = "bottom", to?: Spot) {
    const l = live.current
    if (l.turn && !(l.peeking && l.turn.dir === dir && !to)) settle(l.goal)
    if (!l.turn && !begin(dir, corner, to ?? neighbour(l.spot, dir))) return
    finish(true, easeInOut, 760)
  }

  // Mudança pedida de fora: seletor de livro, de capítulo ou as teclas j e k.
  useEffect(() => {
    const at = live.current.turn?.to ?? live.current.spot
    if (!sheet || (at.bookId === book.id && at.chapter === chapter)) return
    const now = live.current.spot
    const dir: Dir = chapterOrder(book.id, chapter) > chapterOrder(now.bookId, now.chapter) ? 1 : -1
    go(dir, "bottom", startOf(book.id, chapter))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book.id, chapter, sheet])

  useEffect(() => () => cancelAnimationFrame(live.current.frame), [])

  // ── Lembrar a página ──────────────────────────────────────────────────────
  const page = pageOf(spot)
  const metrics = metricsOf(spot)
  useEffect(() => {
    if (sample || !metrics || turn || spot.bookId !== book.id || spot.chapter !== chapter) return
    let first = 1
    for (const [n, [start]] of metrics.ranges) if (start >= page) { first = n; break }
    saveVerse({ bookId: book.id, chapter, version, verse: first })
  }, [sample, metrics, page, turn, spot, book.id, chapter, version])

  // ── Gestos ────────────────────────────────────────────────────────────────
  const drag = useRef({ id: -1, x: 0, y: 0, lastX: 0, lastT: 0, speed: 0, dir: 0 as Dir | 0, inside: false, corner: "bottom" as Corner })
  const pagesRef = useRef<HTMLDivElement>(null)

  const cornerAt = (clientY: number): Corner => {
    const box = pagesRef.current!.getBoundingClientRect()
    return clientY < box.top + box.height * 0.4 ? "top" : "bottom"
  }

  function onPointerDown(e: React.PointerEvent) {
    live.current.suppressClick = false
    if (e.button !== 0 || !e.isPrimary) return
    const target = e.target as HTMLElement
    const edge = target.closest(".bk-edge")
    if (!edge && target.closest("button, a, .bk-touch")) return
    drag.current = {
      id: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastT: e.timeStamp,
      speed: 0, dir: 0, inside: !edge, corner: cornerAt(e.clientY),
    }
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current
    if (d.id !== e.pointerId || !sheet) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (!d.dir) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
      if (Math.abs(dx) < Math.abs(dy)) { d.id = -1; return }
      const dir: Dir = dx < 0 ? 1 : -1
      const l = live.current
      const corner = l.peeking && l.turn ? l.turn.corner : d.corner
      if (l.turn && !(l.peeking && l.turn.dir === dir)) settle(l.goal)
      cancelAnimationFrame(l.frame)
      l.peeking = false
      l.suppressClick = true
      if (!l.turn && !begin(dir, corner)) { d.id = -1; return }
      d.dir = dir
      d.corner = corner
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const dt = e.timeStamp - d.lastT
    if (dt > 0) d.speed = d.speed * 0.6 + ((e.clientX - d.lastX) / dt) * 0.4
    d.lastX = e.clientX
    d.lastT = e.timeStamp
    // Pega pelo meio, a folha anda mais que a mão: não há a outra metade para percorrer.
    const gain = d.inside ? (sheet.spread ? 1.35 : 1.8) : 1
    const rest = restPoint(d.dir, d.corner, false)
    live.current.point = { x: rest.x + dx * gain, y: rest.y + dy }
    cancelAnimationFrame(live.current.frame)
    live.current.frame = requestAnimationFrame(paint)
  }

  function onPointerEnd(e: React.PointerEvent) {
    const d = drag.current
    if (d.id !== e.pointerId) return
    d.id = -1
    if (!d.dir || !sheet || !live.current.turn) return
    const progress = Math.min(1, Math.max(0, (sheet.pageW - live.current.point.x) / (2 * sheet.pageW)))
    const speed = e.timeStamp - d.lastT > 90 ? 0 : d.speed
    finish(e.type !== "pointercancel" && shouldCommit(progress, speed, d.dir))
  }

  function peek(dir: Dir, e: React.PointerEvent) {
    const l = live.current
    if (e.pointerType !== "mouse" || l.turn || !sheet || props.selectedVerses.size || reducedMotion()) return
    const corner = cornerAt(e.clientY)
    if (!begin(dir, corner)) return
    l.peeking = true
    const rest = restPoint(dir, corner, false)
    animate({ x: rest.x - dir * PEEK, y: rest.y + (corner === "bottom" ? -1 : 1) * PEEK * 0.8 }, 220, easeOut, 0)
  }

  function unpeek() {
    if (live.current.peeking && drag.current.id === -1) finish(false, easeOut, 520)
  }

  function onEdge(dir: Dir, e: React.MouseEvent) {
    if (live.current.suppressClick) return
    go(dir, e.detail === 0 ? "bottom" : cornerAt(e.clientY))
  }

  function onClick(e: React.MouseEvent) {
    if (live.current.suppressClick || live.current.turn) return
    const target = e.target as HTMLElement
    const row = target.closest<HTMLElement>("[data-verse]")
    if (target.closest("button, .bk-touch") || !window.getSelection()?.isCollapsed) return
    if (row) toggleVerse(Number(row.dataset.verse))
    else if (props.selectedVerses.size) clearVerses?.()
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const target = e.target as HTMLElement
    const row = target.closest<HTMLElement>("[data-verse]")
    if (row && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault()
      toggleVerse(Number(row.dataset.verse))
      // Pelo teclado, a cápsula recebe o foco; com Esc ele volta ao versículo.
      if (props.tools && !props.selectedVerses.has(Number(row.dataset.verse))) {
        requestAnimationFrame(() => pagesRef.current?.querySelector<HTMLElement>(".bk-slot .bk-touch button")?.focus())
      }
    }
    if (e.key === "Escape" && target.closest(".bk-touch")) {
      const verse = Math.max(...props.selectedVerses)
      pagesRef.current?.querySelector<HTMLElement>(`.bk-slot [data-verse="${verse}"]:not(.is-away)`)?.focus()
    }
  }

  // Atalhos e roda do mouse precisam da versão mais nova de go().
  const goRef = useRef(go)
  useEffect(() => { goRef.current = go })
  const { overlayOpen } = props

  useEffect(() => {
    if (overlayOpen || sample) return
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const target = e.target as HTMLElement
      if (target.closest?.("input, textarea, [contenteditable=true], [role=radiogroup], [role=toolbar]")) return
      const dir = e.key === "ArrowRight" || e.key === "PageDown" ? 1 : e.key === "ArrowLeft" || e.key === "PageUp" ? -1 : 0
      if (!dir) return
      e.preventDefault()
      goRef.current(dir)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [overlayOpen, sample])

  // Dois dedos no touchpad ou a roda do mouse: um gesto, uma página. A inércia
  // continua mandando eventos depois do gesto, por isso a pausa.
  useEffect(() => {
    const el = roomRef.current
    if (!el || sample) return
    let sum = 0
    let last = 0
    let fired = 0
    function onWheel(e: WheelEvent) {
      if (e.ctrlKey || (e.target as HTMLElement).closest("[data-look-panel]")) return
      e.preventDefault()
      const now = performance.now()
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (now - last > 180) { sum = 0; fired = 0 }
      last = now
      if (fired && !(now - fired > 700 && Math.abs(delta) >= 100)) return
      sum += delta
      if (Math.abs(sum) < 36) return
      goRef.current(sum > 0 ? 1 : -1)
      sum = 0
      fired = now
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [sample])

  // ── Páginas ───────────────────────────────────────────────────────────────
  const actions: PageActions = {
    onVerse: toggleVerse,
    onPickBook: () => props.setShowBookModal(true),
    onPickChapter: () => props.setShowChapterModal(true),
    onToggleRead: props.toggleRead,
    onForward: () => go(1),
    onRetry: props.retry,
    tools: props.tools,
  }

  /** A cápsula fica embaixo do último versículo escolhido, na página à vista em que ele termina. */
  function touchOn(p: number, base: number, m: Metrics | undefined): Touch | null {
    if (!props.tools || !props.selectedVerses.size || !m || !sheet) return null
    const verse = Math.max(...props.selectedVerses)
    const range = m.ranges.get(verse)
    if (!range || range[0] > p || Math.min(range[1], base + step - 1) !== p) return null
    return { verse, ...toolsPlace(m.feet.get(`${verse}:${p}`) ?? 0, sheet.textW, sheet.textH) }
  }

  function labelAfter(s: Spot) {
    const next = chapterBeside(s.bookId, s.chapter, 1)
    return next ? `${next.book.name} ${next.chapter}` : null
  }

  function viewOf(s: Spot, offset: 0 | 1): PageView {
    const id = chapterKey(s.bookId, s.chapter, version)
    const at = { bookId: s.bookId, bookName: BOOK_MAP[s.bookId]?.name ?? s.bookId, chapter: s.chapter }
    const verses = chapters[id]
    if (!verses) return { kind: "waiting", at, error: errors[id] ?? null }
    const m = metricsOf(s)
    const p = pageOf(s) + offset
    if (m && p >= m.count) return { kind: "blank" }
    const current = s.bookId === book.id && s.chapter === chapter
    return {
      kind: "text", at, page: p, verses, metrics: m, nextLabel: labelAfter(s),
      touch: current ? touchOn(p, pageOf(s), m) : null,
      marks: {
        highlighted: props.highlighted, bookmarked: props.bookmarked, verseNotes: props.verseNotes,
        selected: current ? props.selectedVerses : null,
        landing: current ? landing : null,
        isRead: props.readChapters.has(`${s.bookId}-${s.chapter}`),
        readSaving: props.readSaving,
      },
    }
  }

  const spread = sheet?.spread ?? false
  // O que está sob a folha que vira.
  const left = turn?.dir === -1 ? turn.to : turn?.from ?? spot
  const right = turn?.dir === 1 ? turn.to : turn?.from ?? spot
  const single = turn?.dir === 1 ? turn.to : turn?.from ?? spot

  const near = [spot, turn?.to, ...([1, -1] as const).map(d => {
    const n = chapterBeside(spot.bookId, spot.chapter, d)
    return n && startOf(n.book.id, n.chapter)
  })]
  const toMeasure = new Map<string, Spot>()
  for (const s of near) if (s) toMeasure.set(chapterKey(s.bookId, s.chapter, version), s)

  const bookInfo = BOOKS.find(b => b.id === spot.bookId)!

  const vars = sheet && {
    "--head": `${sheet.head}px`, "--page-w": `${sheet.pageW}px`, "--page-h": `${sheet.pageH}px`,
    "--text-w": `${sheet.textW}px`, "--text-h": `${sheet.textH}px`,
    "--text-size": `${sheet.font}px`,
  } as React.CSSProperties

  const status = metrics
    ? `${bookInfo.name} ${spot.chapter}, página ${page + 1} de ${metrics.count}`
    : `${bookInfo.name} ${spot.chapter}`

  return (
    <div className="bk-room" ref={roomRef} style={vars ?? undefined}>
      {sheet && (
        <section
          className={cn("bk", spread ? "is-spread" : "is-single")}
          data-tight={sheet.textW < 480}
          aria-label={`Bíblia aberta em ${bookInfo.name} ${spot.chapter}`}
        >
          <p className="sr-only" aria-live="polite">{turn ? "" : status}</p>
          {head?.(sheet.pageW * step < 860)}
          <div className="bk-board" aria-hidden />

          <div
            ref={pagesRef}
            className={cn("bk-pages", turn && "is-turning")}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onClick={onClick}
            onKeyDown={onKeyDown}
          >
            {spread && <div className="bk-slot bk-slot-left"><BookPage view={viewOf(left, 0)} side="left" actions={actions} opening={!head} /></div>}
            <div className="bk-slot bk-slot-right">
              {spread
                ? <BookPage view={viewOf(right, 1)} side="right" actions={actions} opening={!head} />
                : <BookPage view={viewOf(single, 0)} side="single" actions={actions} opening={!head} />}
              {turn && <div className="bk-under" ref={underRef} aria-hidden />}
            </div>

            {turn && (
              <div className="bk-leaf" inert aria-hidden>
                <div className="bk-leaf-front" ref={frontRef}>
                  <BookPage
                    view={viewOf(turn.dir === 1 ? turn.from : turn.to, spread ? 1 : 0)}
                    side={spread ? "right" : "single"} actions={actions} opening={!head}
                  />
                </div>
                <div className="bk-leaf-lift">
                  <div className="bk-leaf-back" ref={backRef}>
                    <BookPage
                      view={spread ? viewOf(turn.dir === 1 ? turn.to : turn.from, 0) : { kind: "blank" }}
                      side="left" actions={actions} opening={!head}
                    />
                  </div>
                </div>
              </div>
            )}

            {!!neighbour(spot, -1) && (
              <button type="button" className="bk-edge bk-edge-prev" aria-label="Página anterior" onMouseDown={e => e.preventDefault()}
                onPointerEnter={e => peek(-1, e)} onPointerLeave={unpeek} onClick={e => onEdge(-1, e)} />
            )}
            {!!neighbour(spot, 1) && (
              <button type="button" className="bk-edge bk-edge-next" aria-label="Próxima página" onMouseDown={e => e.preventDefault()}
                onPointerEnter={e => peek(1, e)} onPointerLeave={unpeek} onClick={e => onEdge(1, e)}>
                <Curl key={`${spot.bookId}-${spot.chapter}-${page}`} lift={curlOf(spread)} />
              </button>
            )}
          </div>

          {[...toMeasure].map(([id, s]) => chapters[id] && (
            <ChapterMeasure
              key={id} id={id} sig={sig} onMeasure={onMeasure}
              at={{ bookId: s.bookId, bookName: BOOK_MAP[s.bookId]?.name ?? s.bookId, chapter: s.chapter }}
              verses={chapters[id]} nextLabel={labelAfter(s)} opening={!head}
            />
          ))}
        </section>
      )}
    </div>
  )
}

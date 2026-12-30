"use client"

import { useSyncExternalStore } from "react"
import { ArrowLeftRight, Bookmark, Check, Copy, Download, PenLine, Share2 } from "lucide-react"
import { HL_COLORS } from "@/lib/bible-reader"
import { cn } from "@/lib/utils"
import type { BiblePageState } from "@/hooks/useBiblePage"

type Props = Pick<BiblePageState,
  "book" | "chapter" | "selectedVerses" | "setSelectedVerses" | "highlighted" | "bookmarked" | "copied" |
  "selectionRef" | "copyVerse" | "shareVerse" | "downloadVerseImage" | "paintSelection" | "toggleBookmark" |
  "openNote" | "fetchCompare"
>

const never = () => () => {}

/** A cápsula que se abre embaixo do versículo tocado: as cores do grifo e o que fazer com ele. */
export function VerseTools(s: Props) {
  const canShare = useSyncExternalStore(never, () => "share" in navigator, () => false)
  const verses = [...s.selectedVerses].sort((a, b) => a - b)
  if (!verses.length) return null

  const at = (verse: number) => `${s.book.id}-${s.chapter}-${verse}`
  const marked = verses.some(v => s.bookmarked[at(v)])
  const clear = () => s.setSelectedVerses(new Set())

  const actions = [
    { name: "Anotar", icon: PenLine, run: () => { s.openNote(verses[0]); clear() } },
    { name: marked ? "Tirar o marcador" : "Marcar", icon: Bookmark, on: marked, run: () => { verses.forEach(v => void s.toggleBookmark(v)); clear() } },
    { name: s.copied ? "Copiado" : "Copiar", icon: s.copied ? Check : Copy, run: s.copyVerse },
    ...(canShare ? [{ name: "Enviar", icon: Share2, run: s.shareVerse }] : []),
    { name: "Baixar imagem", icon: Download, run: s.downloadVerseImage },
    { name: "Comparar versões", icon: ArrowLeftRight, run: () => { void s.fetchCompare(verses[0]); clear() } },
  ]

  function onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!step) return
    const buttons = [...e.currentTarget.querySelectorAll("button")]
    buttons[buttons.indexOf(document.activeElement as HTMLButtonElement) + step]?.focus()
  }

  return (
    <div className="vt" role="toolbar" aria-label={`Ações para ${s.selectionRef()}`} onKeyDown={onKeyDown}>
      <div className="vt-row">
        {HL_COLORS.map(c => {
          const on = verses.every(v => s.highlighted[at(v)] === c.id)
          const name = on ? `Tirar o grifo ${c.name.toLowerCase()}` : `Grifar de ${c.name.toLowerCase()}`
          return (
            <button key={c.id} type="button" className="vt-ink" style={{ "--acc": c.style } as React.CSSProperties}
              aria-label={name} title={name} aria-pressed={on} onClick={() => s.paintSelection(c.id)}>
              {on && <Check aria-hidden />}
            </button>
          )
        })}
      </div>
      <div className="vt-row">
        {actions.map(({ name, icon: Icon, run, ...a }) => (
          <button key={name} type="button" className="vt-act" aria-label={name} title={name} onClick={() => void run()}>
            <Icon aria-hidden className={cn("on" in a && a.on && "fill-current")} />
          </button>
        ))}
      </div>
    </div>
  )
}

"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ALargeSmall, ChevronDown, Maximize2, Minimize2, PenLine, Search } from "lucide-react"
import { ScenePicker, ThemePicker } from "@/components/LookPickers"
import { cn } from "@/lib/utils"
import { VERSIONS } from "@/lib/bible-reader"
import { titleWidth } from "@/lib/title-width"
import type { BiblePageState } from "@/hooks/useBiblePage"

type Props = Pick<BiblePageState,
  "book" | "chapter" | "version" | "changeVersion" | "fontSize" | "setFontSize" |
  "focusMode" | "setFocusMode" | "openChapterNote" | "verseNotes" |
  "setShowBookModal" | "setShowChapterModal"
> & {
  /** Livro estreito: o que não cabe na cápsula vai para o painel. */
  compact: boolean
}

const SIZES = [
  { id: "sm", name: "Letra pequena", px: 15 },
  { id: "md", name: "Letra média", px: 19 },
  { id: "lg", name: "Letra grande", px: 24 },
] as const

/** O nome do livro mergulha atrás das páginas; as ferramentas ficam numa cápsula de vidro. */
export function BookHead({
  compact, book, chapter, version, changeVersion, fontSize, setFontSize,
  focusMode, setFocusMode, openChapterNote, verseNotes, setShowBookModal, setShowChapterModal,
}: Props) {
  const [open, setOpen] = useState(false)
  const hasNote = !!verseNotes[`${book.id}-${chapter}-0`]
  const versionLabel = VERSIONS.find(v => v.id === version)?.label

  useEffect(() => {
    if (!open) return
    function onDown(e: PointerEvent) {
      if (!(e.target as HTMLElement).closest("[data-look-panel]")) setOpen(false)
    }
    // Na captura, para o Esc fechar só o painel e não sair também do foco.
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { e.stopPropagation(); setOpen(false) }
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey, true)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey, true)
    }
  }, [open])

  const full = !compact && !focusMode
  const noteLabel = hasNote ? "Abrir a nota do capítulo" : "Anotar neste capítulo"
  const focusLabel = focusMode ? "Sair do foco" : "Ler em foco"
  const FocusIcon = focusMode ? Minimize2 : Maximize2
  const toggleFocus = () => { setFocusMode(f => !f); setOpen(false) }

  return (
    <header className="bk-head" data-compact={compact}>
      <h1 key={`${book.id}-${chapter}`} className="bk-title" data-tail={/[çgpq]/.test(book.name)} style={{ "--n": titleWidth(`${book.name} ${chapter}`).toFixed(2) } as React.CSSProperties}>
        <button type="button" onClick={() => setShowBookModal(true)} aria-label={`${book.name}. Escolher outro livro`}>{book.name}</button>{" "}
        <button type="button" onClick={() => setShowChapterModal(true)} aria-label={`Capítulo ${chapter}. Escolher outro capítulo`}>{chapter}</button>
      </h1>

      <div className="bk-caps" role="group" aria-label="Leitura">
        {full && (
          <>
            <button type="button" className="bk-caps-version" data-look-panel onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={`Versão ${versionLabel}. Trocar de versão`}>
              {versionLabel}<ChevronDown aria-hidden />
            </button>
            <Link href="/biblia/busca" aria-label="Buscar na Bíblia" title="Buscar na Bíblia"><Search aria-hidden /></Link>
          </>
        )}
        {!focusMode && (
          <button type="button" className={cn(hasNote && "is-on")} onClick={openChapterNote} aria-label={noteLabel} title={noteLabel}>
            <PenLine aria-hidden />
          </button>
        )}
        {(full || focusMode) && (
          <button type="button" onClick={toggleFocus} aria-label={focusLabel} title={focusLabel}><FocusIcon aria-hidden /></button>
        )}
        <button type="button" className={cn(open && "is-on")} data-look-panel onClick={() => setOpen(o => !o)}
          aria-expanded={open} aria-label="Ajustar a leitura" title="Ajustar a leitura">
          <ALargeSmall aria-hidden />
        </button>
      </div>

      {open && (
        <div className="bk-look" data-look-panel role="dialog" aria-label="Ajustar a leitura">
          <section role="group" aria-label="Versão">
            <h2>Versão</h2>
            <div className="seg">
              {VERSIONS.map(v => (
                <button key={v.id} type="button" title={v.desc} aria-pressed={version === v.id} onClick={() => changeVersion(v.id)}>{v.label}</button>
              ))}
            </div>
          </section>
          <section role="group" aria-label="Tamanho da letra">
            <h2>Letra</h2>
            <div className="seg">
              {SIZES.map(s => (
                <button key={s.id} type="button" aria-label={s.name} aria-pressed={fontSize === s.id} style={{ fontSize: s.px }} onClick={() => setFontSize(s.id)}>A</button>
              ))}
            </div>
          </section>
          <section><h2>Página</h2><ThemePicker /></section>
          <section><h2>Foto de fundo</h2><ScenePicker /></section>
          {!full && !focusMode && (
            <section className="grid grid-cols-2 gap-2">
              <Link href="/biblia/busca" className="btn btn-small"><Search aria-hidden />Buscar</Link>
              <button type="button" className="btn btn-small" onClick={toggleFocus}><FocusIcon aria-hidden />{focusLabel}</button>
            </section>
          )}
        </div>
      )}
    </header>
  )
}

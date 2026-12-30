"use client"

import { useCallback, useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"
import { useBiblePage } from "@/hooks/useBiblePage"
import { BibleBook } from "@/components/bible/book/BibleBook"
import { BookHead } from "@/components/bible/book/BookHead"
import { VerseTools } from "@/components/bible/book/VerseTools"
import { BibleVerseNotePanel, BibleChapterNotePanel } from "@/components/bible/BibleNotePanel"
import { BibleComparePanel } from "@/components/bible/BibleComparePanel"
import { BookModal, ChapterModal } from "@/components/bible/BibleModals"

const never = () => () => {}

// A posição de leitura mora na URL e no aparelho, e o servidor não a conhece.
// Desenhar só no navegador evita abrir em Gênesis e pular para o lugar certo.
export default function BibliaPage() {
  const inBrowser = useSyncExternalStore(never, () => true, () => false)
  return inBrowser ? <Reader /> : <div className="bk-reader" />
}

function Reader() {
  const s = useBiblePage()
  const { setSelectedVerses } = s
  const clearVerses = useCallback(() => setSelectedVerses(none => (none.size ? new Set() : none)), [setSelectedVerses])
  return (
    <>
      <div className={cn("bk-reader", s.focusMode && "is-focus")}>
        <BibleBook
          {...s} clearVerses={clearVerses}
          tools={<VerseTools {...s} />} head={compact => <BookHead {...s} compact={compact} />}
        />
      </div>

      <BibleVerseNotePanel {...s} />
      <BibleChapterNotePanel {...s} />
      <BibleComparePanel {...s} />
      <ChapterModal {...s} />
      <BookModal {...s} />
      {s.toast && <p className="bk-toast" role="status">{s.toast}</p>}
    </>
  )
}

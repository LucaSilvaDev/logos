"use client"

import { Trash2 } from "lucide-react"
import { ReaderPanel } from "@/components/bible/ReaderPanel"
import type { BiblePageState } from "@/hooks/useBiblePage"

function NoteForm({ title, hint, value, onChange, saving, exists, onSave, onClose }: {
  title: string
  hint: string
  value: string
  onChange: (text: string) => void
  saving: boolean
  exists: boolean
  onSave: (text?: string) => void
  onClose: () => void
}) {
  return (
    <ReaderPanel title={title} onClose={onClose}>
      <textarea
        className="rp-text"
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-label={title}
        placeholder={hint}
        autoFocus
        rows={4}
        maxLength={5000}
      />
      <div className="rp-actions">
        {exists && (
          <button type="button" className="rp-delete" disabled={saving} onClick={() => onSave("")}>
            <Trash2 aria-hidden /> Excluir
          </button>
        )}
        <button type="button" className="rp-btn" onClick={onClose}>Cancelar</button>
        <button type="button" className="rp-btn is-main" disabled={saving || (!exists && !value.trim())} onClick={() => onSave()}>
          {saving ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </ReaderPanel>
  )
}

export function BibleVerseNotePanel(s: Pick<BiblePageState,
  "book" | "chapter" | "noteVerse" | "noteText" | "noteSaving" | "verseNotes" |
  "setNoteVerse" | "setNoteText" | "saveNote"
>) {
  if (s.noteVerse === null) return null
  return (
    <NoteForm
      title={`Nota em ${s.book.name} ${s.chapter}:${s.noteVerse}`}
      hint="O que este versículo diz a você?"
      value={s.noteText}
      onChange={s.setNoteText}
      saving={s.noteSaving}
      exists={!!s.verseNotes[`${s.book.id}-${s.chapter}-${s.noteVerse}`]}
      onSave={s.saveNote}
      onClose={() => s.setNoteVerse(null)}
    />
  )
}

export function BibleChapterNotePanel(s: Pick<BiblePageState,
  "book" | "chapter" | "chapterNoteOpen" | "chapterNoteText" | "chapterNoteSaving" | "verseNotes" |
  "setChapterNoteOpen" | "setChapterNoteText" | "saveChapterNote"
>) {
  if (!s.chapterNoteOpen) return null
  return (
    <NoteForm
      title={`Nota de ${s.book.name} ${s.chapter}`}
      hint="Pontos importantes, perguntas, o que ficou deste capítulo."
      value={s.chapterNoteText}
      onChange={s.setChapterNoteText}
      saving={s.chapterNoteSaving}
      exists={!!s.verseNotes[`${s.book.id}-${s.chapter}-0`]}
      onSave={s.saveChapterNote}
      onClose={() => s.setChapterNoteOpen(false)}
    />
  )
}

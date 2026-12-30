"use client"

import { useState } from "react"
import { submitJson } from "@/lib/submit-json"
import { useRichEditor } from "@/hooks/useRichEditor"
import { ALL_BOOK_NAMES } from "@/lib/reading-plan"
import { NOTE_TYPES } from "@/lib/study-notes"
import { DeskField, WritingDesk } from "./WritingDesk"

export interface StudyDraft {
  id?: string
  title: string
  book: string
  chapter: number | null
  verse: number | null
  type: string
  tags: string
  content: string
}

export function StudyNoteForm({ draft }: { draft: StudyDraft }) {
  const [title, setTitle] = useState(draft.title)
  const [book, setBook] = useState(draft.book)
  const [chapter, setChapter] = useState(draft.chapter?.toString() ?? "")
  const [verse, setVerse] = useState(draft.verse?.toString() ?? "")
  const [type, setType] = useState(draft.type)
  const [tags, setTags] = useState(draft.tags)
  const editor = useRichEditor({ placeholder: "O que o texto diz, o que ele significa, o que muda em você.", content: draft.content })

  return (
    <WritingDesk
      noun="esta nota" title={title} onTitle={setTitle} editor={editor}
      back={draft.id ? { href: `/estudo/${draft.id}`, label: "Voltar à nota" } : { href: "/estudo", label: "Estudar" }}
      onSave={async () => {
        const body = {
          title: title.trim(), content: editor!.getHTML(), book, type, tags,
          chapter: parseInt(chapter) || null, verse: parseInt(verse) || null,
        }
        if (draft.id) { await submitJson(`/api/estudo/${draft.id}`, "PATCH", body); return `/estudo/${draft.id}` }
        return `/estudo/${(await submitJson("/api/estudo", "POST", body)).id}`
      }}
      onDelete={draft.id ? async () => { await submitJson(`/api/estudo/${draft.id}`, "DELETE"); return "/estudo" } : undefined}
    >
      <DeskField label="Livro" className="min-w-44 flex-1">
        <select value={book} onChange={e => setBook(e.target.value)} className="input">
          {ALL_BOOK_NAMES.map(b => <option key={b}>{b}</option>)}
        </select>
      </DeskField>
      <DeskField label="Capítulo" className="w-24">
        <input type="number" inputMode="numeric" min={1} max={150} value={chapter} onChange={e => setChapter(e.target.value)} className="input" />
      </DeskField>
      <DeskField label="Versículo" className="w-24">
        <input type="number" inputMode="numeric" min={1} max={176} value={verse} onChange={e => setVerse(e.target.value)} className="input" />
      </DeskField>
      <DeskField label="Tipo" className="min-w-44 flex-1">
        <select value={type} onChange={e => setType(e.target.value)} className="input">
          {Object.entries(NOTE_TYPES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </DeskField>
      <DeskField label="Marcadores, separados por vírgula" className="w-full">
        <input value={tags} onChange={e => setTags(e.target.value)} maxLength={500} className="input" />
      </DeskField>
    </WritingDesk>
  )
}

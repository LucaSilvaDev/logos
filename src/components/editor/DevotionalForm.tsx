"use client"

import { useState } from "react"
import { submitJson } from "@/lib/submit-json"
import { useRichEditor } from "@/hooks/useRichEditor"
import { DeskField, WritingDesk } from "./WritingDesk"

export interface DevotionalDraft { id?: string; title: string; bibleRef: string; tags: string; content: string }

export function DevotionalForm({ draft }: { draft: DevotionalDraft }) {
  const [title, setTitle] = useState(draft.title)
  const [bibleRef, setBibleRef] = useState(draft.bibleRef)
  const [tags, setTags] = useState(draft.tags)
  const editor = useRichEditor({ placeholder: "O que este texto disse a você hoje? Digite @ para citar um versículo.", link: true, content: draft.content })

  return (
    <WritingDesk
      noun="esta página" title={title} onTitle={setTitle} editor={editor}
      back={draft.id ? { href: `/devocional/${draft.id}`, label: "Voltar à página" } : { href: "/devocional", label: "Devocional" }}
      onSave={async () => {
        const body = {
          title: title.trim(), content: editor!.getHTML(), bibleRef: bibleRef.trim() || null,
          tags: tags.split(",").map(t => t.trim().replace(/^#/, "")).filter(Boolean).join(","),
        }
        if (draft.id) { await submitJson(`/api/devocional/${draft.id}`, "PATCH", body); return `/devocional/${draft.id}` }
        return `/devocional/${(await submitJson("/api/devocional", "POST", { ...body, mood: null })).id}`
      }}
      onDelete={draft.id ? async () => { await submitJson(`/api/devocional/${draft.id}`, "DELETE"); return "/devocional" } : undefined}
    >
      <DeskField label="Texto bíblico" className="min-w-52 flex-1">
        <input value={bibleRef} onChange={e => setBibleRef(e.target.value)} maxLength={100} placeholder="Salmos 23:1" className="input" />
      </DeskField>
      <DeskField label="Marcadores, separados por vírgula" className="min-w-52 flex-1">
        <input value={tags} onChange={e => setTags(e.target.value)} maxLength={500} placeholder="gratidão, família" className="input" />
      </DeskField>
    </WritingDesk>
  )
}

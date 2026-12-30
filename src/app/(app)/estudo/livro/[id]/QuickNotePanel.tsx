"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { submitJson } from "@/lib/submit-json"

export function QuickNotePanel({ bookName }: { bookName: string }) {
  const router = useRouter()
  const [chapter, setChapter] = useState("")
  const [content, setContent] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")
    const chap = parseInt(chapter) || null
    try {
      await submitJson("/api/estudo", "POST", {
        title: chap ? `${bookName} ${chap}` : bookName,
        content: content.trim(), book: bookName, chapter: chap, type: "application",
      })
      setContent("")
      setChapter("")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "A nota não foi salva. Tente de novo.")
    }
    setSaving(false)
  }

  return (
    <form onSubmit={save} className="sheet">
      <label htmlFor="nota" className="label">Nota rápida em {bookName}</label>
      <textarea id="nota" value={content} onChange={e => setContent(e.target.value)} rows={3} maxLength={5000} required className="input min-h-28" />
      {error && <p role="alert" className="mt-2 text-bad">{error}</p>}
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="w-24"><span className="label">Capítulo</span>
          <input type="number" inputMode="numeric" min={1} max={150} value={chapter} onChange={e => setChapter(e.target.value)} className="input" />
        </label>
        <button type="submit" disabled={saving || !content.trim()} className="btn btn-main">{saving ? "Salvando…" : "Salvar nota"}</button>
        <Link href={`/estudo/nova?book=${encodeURIComponent(bookName)}`} className="btn btn-bare">Abrir a folha inteira</Link>
      </div>
    </form>
  )
}

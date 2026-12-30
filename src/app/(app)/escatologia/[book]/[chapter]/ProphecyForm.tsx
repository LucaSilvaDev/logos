"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { BigTitle } from "@/components/layout/PageHeader"
import { submitJson } from "@/lib/submit-json"

const FIELDS = [
  { key: "historicalFulfillment", label: "O que já se cumpriu", hint: "Por exemplo, a destruição de Jerusalém no ano 70." },
  { key: "futureProphecy",        label: "O que ainda virá",    hint: "Que acontecimentos este texto anuncia?" },
  { key: "tribulationNote",       label: "Tribulação",          hint: "O que o texto diz sobre o sofrimento da igreja?" },
  { key: "christReturnNote",      label: "Segunda vinda",       hint: "Como ele aponta para a volta de Cristo?" },
  { key: "generalNotes",          label: "Outras notas",        hint: "Contexto, palavras difíceis, textos parecidos." },
] as const

type Notes = Record<(typeof FIELDS)[number]["key"], string>

export function ProphecyForm({ book, chapter, readHref, title, saved }: {
  book: string; chapter: number; readHref: string; title: string; saved: Notes
}) {
  const router = useRouter()
  const [notes, setNotes] = useState(saved)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      await submitJson(`/api/escatologia/${encodeURIComponent(book)}/${chapter}`, "POST", { title, ...notes })
      router.push("/escatologia")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "O estudo não foi salvo. Tente de novo.")
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="page page-narrow">
      <div className="desk-bar">
        <Link href="/escatologia" className="btn btn-small"><ArrowLeft aria-hidden />Escatologia</Link>
        <button type="submit" disabled={saving} className="btn btn-main btn-small">{saving ? "Salvando…" : "Salvar"}</button>
      </div>
      <header>
        <BigTitle>{`${book} ${chapter}`}</BigTitle>
        <p className="mt-4"><Link href={readHref} className="link">Ler o capítulo</Link></p>
      </header>
      {error && <p role="alert" className="mt-4! text-bad">{error}</p>}
      <div className="mt-9! space-y-7">
        {FIELDS.map(f => (
          <div key={f.key}>
            <label htmlFor={f.key} className="label mb-0!">{f.label}</label>
            <p id={`${f.key}-hint`} className="meta mb-2">{f.hint}</p>
            <textarea
              id={f.key} aria-describedby={`${f.key}-hint`} rows={3} maxLength={5000}
              value={notes[f.key]} onChange={e => setNotes(n => ({ ...n, [f.key]: e.target.value }))}
              className="input min-h-28"
            />
          </div>
        ))}
      </div>
    </form>
  )
}

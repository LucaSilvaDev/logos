"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { submitJson } from "@/lib/submit-json"
import { cn } from "@/lib/utils"

const CATEGORIES = [
  { id: "personal", label: "Pessoal" },
  { id: "family",   label: "Família" },
  { id: "church",   label: "Igreja" },
  { id: "missions", label: "Missões" },
]

export default function NovaOracaoPage() {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [category, setCategory] = useState("personal")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError("")
    try {
      await submitJson("/api/oracoes", "POST", { title: title.trim(), content, category })
      router.push("/oracoes")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "A oração não foi salva. Tente de novo.")
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="page page-narrow">
      <div className="desk-bar">
        <Link href="/oracoes" className="btn btn-small"><ArrowLeft aria-hidden />Orações</Link>
        <button type="submit" disabled={!title.trim() || saving} className="btn btn-main btn-small">{saving ? "Salvando…" : "Salvar"}</button>
      </div>
      <h1 className="page-title is-mid">Nova oração</h1>
      {error && <p role="alert" className="mt-4! text-bad">{error}</p>}

      <div className="mt-8! space-y-6">
        <div>
          <label htmlFor="pedido" className="label">Pedido</label>
          <input id="pedido" value={title} onChange={e => setTitle(e.target.value)} maxLength={200} required autoFocus className="input" />
        </div>
        <div role="group" aria-label="Por quem" className="flex flex-wrap gap-2">
          {CATEGORIES.map(c => (
            <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)} className={cn("chip", category === c.id && "chip-on")}>
              {c.label}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor="palavras" className="label">Nas suas palavras</label>
          <textarea id="palavras" value={content} onChange={e => setContent(e.target.value)} rows={8} maxLength={5000} className="input min-h-52 py-4 text-[1.1rem]" />
        </div>
      </div>

      <figure>
        <blockquote className="scripture text-soft">
          Não andeis ansiosos por coisa alguma; antes em tudo apresentai as vossas petições a Deus em oração e súplica, com ação de graças.
        </blockquote>
        <figcaption className="meta mt-3">Filipenses 4:6</figcaption>
      </figure>
    </form>
  )
}

"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import type { Editor } from "@tiptap/react"
import { ArrowLeft, Loader2 } from "lucide-react"
import { EditorToolbar } from "@/components/EditorToolbar"
import { RichEditorContent } from "./RichEditorContent"

/** Folha de escrever dos devocionais e das notas: título, campos próprios, texto, salvar e excluir. */
export function WritingDesk({ noun, back, title, onTitle, editor, onSave, onDelete, children }: {
  noun: string
  back: { href: string; label: string }
  title: string
  onTitle: (title: string) => void
  editor: Editor | null
  /** Grava e devolve o endereço da página escrita. */
  onSave: () => Promise<string>
  /** Exclui e devolve para onde ir. */
  onDelete?: () => Promise<string>
  children: React.ReactNode
}) {
  const router = useRouter()
  const [busy, setBusy] = useState<"save" | "delete" | null>(null)
  const [asking, setAsking] = useState(false)
  const [error, setError] = useState("")
  const dirty = useRef(false)

  // Fechar a aba com texto não salvo pede confirmação.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault() }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [])

  async function run(kind: "save" | "delete", work: () => Promise<string>) {
    setBusy(kind)
    setError("")
    try {
      const href = await work()
      dirty.current = false
      router.push(href)
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não deu certo. Tente de novo.")
      setBusy(null)
    }
  }

  return (
    <form
      className="page page-narrow"
      onInput={() => { dirty.current = true }}
      onSubmit={e => { e.preventDefault(); if (title.trim() && editor) void run("save", onSave) }}
    >
      <div className="desk-bar">
        <Link href={back.href} className="btn btn-small"><ArrowLeft aria-hidden />{back.label}</Link>
        <button type="submit" disabled={!title.trim() || !editor || !!busy} className="btn btn-main btn-small">
          {busy === "save" && <Loader2 className="animate-spin" aria-hidden />}
          {busy === "save" ? "Salvando…" : "Salvar"}
        </button>
      </div>

      {error && <p role="alert" className="mt-4! text-bad">{error}</p>}

      <input
        value={title} onChange={e => onTitle(e.target.value)} maxLength={300}
        aria-label="Título" placeholder="Título" className="title-field mt-9!"
      />
      <div className="mt-6! flex flex-wrap gap-4">{children}</div>

      <div className="sheet mt-7! p-0!">
        <EditorToolbar editor={editor} />
        <div className="px-5 py-5 sm:px-8 sm:py-7"><RichEditorContent editor={editor} /></div>
      </div>

      {onDelete && (asking ? (
        <div className="glass">
          <p className="mb-5 text-[17px]">Excluir {noun}? Não dá para desfazer.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!!busy} className="btn text-bad" onClick={() => void run("delete", onDelete)}>
              {busy === "delete" ? "Excluindo…" : "Excluir"}
            </button>
            <button type="button" className="btn btn-bare" onClick={() => setAsking(false)}>Manter</button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-small" onClick={() => setAsking(true)}>Excluir {noun}</button>
      ))}
    </form>
  )
}

export function DeskField({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return <label className={className}><span className="label">{label}</span>{children}</label>
}

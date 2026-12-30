"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { PageHeader } from "@/components/layout/PageHeader"
import { cn } from "@/lib/utils"
import { VERSIONS } from "@/lib/bible-reader"

interface SearchResult {
  bookName: string
  bookId: string
  chapter: number
  verse: number
  text: string
}

type Answer =
  | { key: string; results: SearchResult[]; total: number }
  | { key: string; error: true }

export default function BuscaBibliaPage() {
  return <Suspense><Busca /></Suspense>
}

function Marked({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.toLowerCase())
  if (at === -1) return text
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  )
}

function Busca() {
  const router = useRouter()
  const params = useSearchParams()
  // A busca mora no endereço: voltar do leitor traz os resultados de volta.
  const query = (params.get("q") ?? "").trim()
  const version = VERSIONS.find(v => v.id === params.get("v")) ?? VERSIONS[0]
  const key = `${version.id}|${query}`

  const [typed, setTyped] = useState(query)
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!query) return
    const abort = new AbortController()
    fetch(`/api/biblia/busca?q=${encodeURIComponent(query)}&version=${version.id}`, { signal: abort.signal })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(d => setAnswer({ key, results: d.results, total: d.total }))
      .catch(() => { if (!abort.signal.aborted) setAnswer({ key, error: true }) })
    return () => abort.abort()
  }, [key, query, version.id, attempt])

  function search(q: string, v: string) {
    router.replace(`/biblia/busca?${new URLSearchParams({ q: q.trim(), v })}`, { scroll: false })
  }

  const current = answer?.key === key ? answer : null

  return (
    <div className="page">
      <PageHeader
        of="/busca" title="Buscar na Bíblia"
        description={`Procura nos capítulos da ${version.label} que já foram abertos no Selah.`}
        action={<Link href="/biblia" className="btn">Voltar à leitura</Link>}
      />

      <form role="search" onSubmit={e => { e.preventDefault(); search(typed, version.id) }} className="mt-9!">
        <div className="relative">
          <input
            type="search"
            value={typed}
            onChange={e => setTyped(e.target.value)}
            placeholder="Palavra ou trecho"
            aria-label="Palavra ou trecho para buscar"
            enterKeyHint="search"
            autoFocus={!query}
            className="input input-big pr-34!"
          />
          <button type="submit" disabled={!typed.trim()} className="btn btn-main absolute top-2.5 right-2.5">Buscar</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Versão">
          {VERSIONS.map(v => (
            <button
              key={v.id}
              type="button"
              title={v.desc}
              aria-pressed={version.id === v.id}
              onClick={() => search(typed, v.id)}
              className={cn("chip", version.id === v.id && "chip-on")}
            >
              {v.label}
            </button>
          ))}
        </div>
      </form>

      <div aria-live="polite" className="mt-8!">
        {query && !current && <p className="text-[17px] text-soft">Buscando…</p>}

        {current && "error" in current && (
          <p className="text-[17px]">A busca falhou. <button type="button" className="link" onClick={() => { setAnswer(null); setAttempt(n => n + 1) }}>Tentar de novo</button></p>
        )}

        {current && "results" in current && current.results.length === 0 && (
          <p className="text-[17px]">Nada com “{query}” na {version.label}. Tente uma palavra só, ou outra versão.</p>
        )}

        {current && "results" in current && current.results.length > 0 && (
          <>
            <p className="meta mb-3">
              {current.total > current.results.length
                ? `Os primeiros ${current.results.length} de ${current.total.toLocaleString("pt-BR")} versículos`
                : current.total === 1 ? "1 versículo" : `${current.total} versículos`}
            </p>
            <div className="rows">
              {current.results.map(r => (
                <Link
                  key={`${r.bookId}-${r.chapter}-${r.verse}`}
                  href={`/biblia?book=${r.bookId}&chapter=${r.chapter}&version=${version.id}&verse=${r.verse}`}
                  className="row"
                >
                  <span className="min-w-0">
                    <span className="row-title block">{r.bookName} {r.chapter}:{r.verse}</span>
                    <span className="mt-1 block text-[17px] leading-relaxed text-soft"><Marked text={r.text} query={query} /></span>
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

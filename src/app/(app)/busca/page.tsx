"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { PageHeader } from "@/components/layout/PageHeader"
import type { SearchResult } from "@/app/api/search/route"
import { cn } from "@/lib/utils"

type Kind = SearchResult["type"]
const KINDS: Record<Kind, { one: string; many: string }> = {
  verse:      { one: "Bíblia",     many: "Bíblia" },
  devocional: { one: "Devocional", many: "Devocionais" },
  estudo:     { one: "Nota",       many: "Notas" },
  oracao:     { one: "Oração",     many: "Orações" },
}

function Marked({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.toLowerCase())
  if (!query || at === -1) return text
  return <>{text.slice(0, at)}<mark>{text.slice(at, at + query.length)}</mark>{text.slice(at + query.length)}</>
}

function Busca() {
  const params = useSearchParams()
  const [query, setQuery] = useState(params.get("q") ?? "")
  const [kind, setKind] = useState<Kind | null>(null)
  const [found, setFound] = useState<{ query: string; results: SearchResult[] | null } | null>(null)
  const [retry, setRetry] = useState(0)
  const q = query.trim()

  useEffect(() => {
    if (q.length < 2) return
    const ctrl = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        if (!res.ok) throw new Error()
        setFound({ query: q, results: await res.json() })
      } catch { if (!ctrl.signal.aborted) setFound({ query: q, results: null }) }
    }, 350)
    return () => { clearTimeout(timer); ctrl.abort() }
  }, [q, retry])

  const current = q.length >= 2 && found?.query === q ? found : null
  const results = current?.results ?? []
  const kinds = (Object.keys(KINDS) as Kind[]).filter(k => results.some(r => r.type === k))
  const shown = kind && kinds.includes(kind) ? results.filter(r => r.type === kind) : results

  return (
    <div className="page">
      <PageHeader of="/busca" title="Busca" description="Procura nos versículos que você já leu e em tudo o que você escreveu." />

      <div className="mt-9!">
        <label htmlFor="busca" className="sr-only">Palavra ou frase</label>
        <input id="busca" type="search" value={query} onChange={e => setQuery(e.target.value)} autoFocus maxLength={200} placeholder="Palavra ou frase" className="input input-big" />
      </div>

      {kinds.length > 1 && (
        <div role="group" aria-label="Mostrar" className="mt-4! flex flex-wrap gap-2">
          <button type="button" aria-pressed={!kind} onClick={() => setKind(null)} className={cn("chip", !kind && "chip-on")}>Tudo</button>
          {kinds.map(k => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cn("chip", kind === k && "chip-on")}>
              {KINDS[k].many} <span className="tabular-nums">{results.filter(r => r.type === k).length}</span>
            </button>
          ))}
        </div>
      )}

      <div aria-live="polite" className="mt-8!">
        {q.length < 2 ? null : !current ? (
          <p className="text-[17px] text-soft">Buscando…</p>
        ) : !current.results ? (
          <p className="text-[17px]">A busca falhou. <button type="button" className="link" onClick={() => { setFound(null); setRetry(r => r + 1) }}>Tentar de novo</button></p>
        ) : results.length === 0 ? (
          <p className="text-[17px]">Nada com “{q}”. <Link href={`/biblia/busca?q=${encodeURIComponent(q)}`} className="link">Procurar na Bíblia inteira</Link></p>
        ) : (
          <div className="rows">
            {shown.map(r => (
              <Link key={`${r.type}-${r.id}`} href={r.url} className="row">
                <span className="min-w-0">
                  <span className="row-title block"><Marked text={r.title} query={q} /></span>
                  {r.excerpt && <span className="mt-1 line-clamp-2 text-soft"><Marked text={r.excerpt} query={q} /></span>}
                </span>
                <span className="meta shrink-0">{KINDS[r.type].one}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function BuscaPage() {
  return <Suspense><Busca /></Suspense>
}

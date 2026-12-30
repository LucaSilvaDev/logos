"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import type { SearchResult } from "@/app/api/search/route"
import type { SuggestionState } from "@/hooks/useEditorSuggestion"
import { cn } from "@/lib/utils"

const BOOKS: [abbr: string, name: string][] = [
  ["Gn", "Gênesis"], ["Ex", "Êxodo"], ["Lv", "Levítico"], ["Nm", "Números"], ["Dt", "Deuteronômio"],
  ["Js", "Josué"], ["Jz", "Juízes"], ["Rt", "Rute"], ["1Sm", "1 Samuel"], ["2Sm", "2 Samuel"],
  ["1Rs", "1 Reis"], ["2Rs", "2 Reis"], ["1Cr", "1 Crônicas"], ["2Cr", "2 Crônicas"], ["Ed", "Esdras"],
  ["Ne", "Neemias"], ["Et", "Ester"], ["Jó", "Jó"], ["Sl", "Salmos"], ["Pv", "Provérbios"],
  ["Ec", "Eclesiastes"], ["Ct", "Cânticos"], ["Is", "Isaías"], ["Jr", "Jeremias"], ["Lm", "Lamentações"],
  ["Ez", "Ezequiel"], ["Dn", "Daniel"], ["Os", "Oséias"], ["Jl", "Joel"], ["Am", "Amós"],
  ["Ob", "Obadias"], ["Jn", "Jonas"], ["Mq", "Miquéias"], ["Na", "Naum"], ["Hc", "Habacuque"],
  ["Sf", "Sofonias"], ["Ag", "Ageu"], ["Zc", "Zacarias"], ["Ml", "Malaquias"], ["Mt", "Mateus"],
  ["Mc", "Marcos"], ["Lc", "Lucas"], ["Jo", "João"], ["At", "Atos"], ["Rm", "Romanos"],
  ["1Co", "1 Coríntios"], ["2Co", "2 Coríntios"], ["Gl", "Gálatas"], ["Ef", "Efésios"], ["Fp", "Filipenses"],
  ["Cl", "Colossenses"], ["1Ts", "1 Tessalonicenses"], ["2Ts", "2 Tessalonicenses"], ["1Tm", "1 Timóteo"], ["2Tm", "2 Timóteo"],
  ["Tt", "Tito"], ["Fm", "Filêmon"], ["Hb", "Hebreus"], ["Tg", "Tiago"], ["1Pe", "1 Pedro"],
  ["2Pe", "2 Pedro"], ["1Jo", "1 João"], ["2Jo", "2 João"], ["3Jo", "3 João"], ["Jd", "Judas"],
  ["Ap", "Apocalipse"],
]

/** "joao" encontra João. */
const plain = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()

function matchBooks(query: string) {
  const q = plain(query)
  const starts = BOOKS.filter(([abbr, name]) => plain(abbr).startsWith(q) || plain(name).startsWith(q))
  return [...starts, ...BOOKS.filter(b => !starts.includes(b) && plain(b[1]).includes(q))].slice(0, 8)
}

interface Item { key: string; title: string; side: string; text: string }

export function SuggestionDropdown({ suggestion, onAccept, onDismiss }: {
  suggestion: SuggestionState
  onAccept: (text: string) => void
  onDismiss: () => void
}) {
  const { type, query, coords } = suggestion
  const [cursor, setCursor] = useState({ query, index: 0 })
  const [found, setFound] = useState<{ query: string; notes: SearchResult[] } | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (type !== "note" || query.trim().length < 2) return
    const ctrl = new AbortController()
    fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: ctrl.signal })
      .then(r => r.ok ? r.json() : [])
      .then((all: SearchResult[]) => setFound({ query, notes: all.filter(r => r.type === "estudo") }))
      .catch(() => {})
    return () => ctrl.abort()
  }, [type, query])

  const loading = type === "note" && query.trim().length > 1 && found?.query !== query
  const items: Item[] = type === "verse"
    ? matchBooks(query).map(([abbr, name]) => ({ key: abbr, title: name, side: abbr, text: `@${abbr} ` }))
    : loading ? [] : (query.trim().length > 1 ? found?.notes ?? [] : []).map(n => ({ key: n.id, title: n.title, side: n.meta ?? "", text: `[[${n.title}]]` }))
  // Letra nova, seleção volta ao primeiro.
  const index = cursor.query === query ? Math.min(cursor.index, Math.max(0, items.length - 1)) : 0

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!["ArrowDown", "ArrowUp", "Enter", "Escape", "Tab"].includes(e.key)) return
      // Sem sugestão, o Enter continua sendo uma linha nova.
      if (e.key !== "Escape" && items.length === 0) return
      e.preventDefault()
      e.stopPropagation()
      if (e.key === "Escape") onDismiss()
      else if (e.key === "ArrowDown") setCursor({ query, index: (index + 1) % items.length })
      else if (e.key === "ArrowUp") setCursor({ query, index: (index - 1 + items.length) % items.length })
      else onAccept(items[index].text)
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  })

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" })
  }, [index])

  const width = 280
  const left = Math.max(12, Math.min(coords.left, window.innerWidth - width - 12))
  // Sem espaço embaixo (teclado do celular aberto), a lista sobe para cima da linha.
  const place = coords.bottom + 300 > window.innerHeight ? { bottom: window.innerHeight - coords.bottom + 30 } : { top: coords.bottom + 6 }
  const empty = loading ? "Buscando…"
    : items.length > 0 ? null
    : type === "verse" ? "Nenhum livro com esse nome."
    : query.trim().length > 1 ? "Nenhuma nota com esse título." : "Digite o título da nota."

  return createPortal(
    <div className="suggest" style={{ left, width, ...place }} onMouseDown={e => e.preventDefault()}>
      <p className="meta px-5 pb-1 pt-4">{type === "verse" ? "Citar um livro da Bíblia" : "Ligar a uma nota"}</p>
      <div ref={listRef} role="listbox" aria-label="Sugestões" className="max-h-56 overflow-y-auto pb-1.5">
        {items.map((item, i) => (
          <button
            key={item.key} type="button" role="option" aria-selected={i === index}
            className={cn("flex w-full items-baseline justify-between gap-3 px-5 py-2.5 text-left text-[15.5px]", i === index && "bg-field")}
            onMouseMove={() => { if (i !== index) setCursor({ query, index: i }) }} onClick={() => onAccept(item.text)}
          >
            <span className="truncate">{item.title}</span><span className="meta shrink-0">{item.side}</span>
          </button>
        ))}
        {empty && <p className="px-5 pt-1 pb-3 text-[15.5px] text-soft">{empty}</p>}
      </div>
    </div>,
    document.body
  )
}

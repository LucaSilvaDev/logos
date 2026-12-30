"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { BOOK_ID_NAMES } from "@/lib/reading-plan"
import { readSavedVerse } from "@/lib/saved-verse"

export interface Place { bookId: string; chapter: number; version: string }

const FIRST: Place = { bookId: "JHN", chapter: 1, version: "nvi" }

function readLocalPlace(): Place | null {
  try {
    const place = JSON.parse(localStorage.getItem("selah-bible-pos") ?? "null")
    return place?.bookId && place?.chapter ? place : null
  } catch { return null }
}

/** Corta numa palavra, para o versículo caber em três linhas. */
function excerpt(text: string, max = 105) {
  return text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max)).replace(/[,;:.]$/, "")}…`
}

/** O convite e o caminho de volta. O lugar guardado na conta vale mais que o do aparelho; o versículo só o aparelho sabe. */
export function HomeStage({ greeting, saved }: { greeting: string; saved: Place | null }) {
  const [local, setLocal] = useState<Place | null>(null)
  const [line, setLine] = useState<{ text: string; verse: number } | null>(null)
  const place = saved ?? local
  const { bookId, chapter, version: savedVersion } = place ?? FIRST
  const version = savedVersion || "nvi"

  useEffect(() => {
    // Só o navegador conhece o aparelho; o servidor desenha com o que tem.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!saved) setLocal(readLocalPlace())
  }, [saved])

  useEffect(() => {
    const abort = new AbortController()
    const mark = readSavedVerse()
    const stopped = mark?.bookId === bookId && mark.chapter === chapter ? mark.verse : 1
    fetch(`/api/biblia?book=${bookId}&chapter=${chapter}&version=${version}`, { signal: abort.signal })
      .then(r => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d: { verses?: { number: number; text: string }[] }) => {
        const verse = d.verses?.find(v => v.number === stopped) ?? d.verses?.[0]
        setLine({ text: verse ? excerpt(verse.text) : "", verse: verse?.number ?? 1 })
      })
      .catch(() => { if (!abort.signal.aborted) setLine({ text: "", verse: 1 }) })
    return () => abort.abort()
  }, [bookId, chapter, version])

  return (
    <section className="home-hero">
      <p className="home-hi">{greeting}</p>
      <h1 className="home-title">Leia a <br />Bíblia toda <br />e sempre!</h1>
      <div className="home-lead" data-ready={line !== null}>
        <p>{line?.text || (place ? "Volte para onde você parou." : "O Evangelho que apresenta Cristo sem rodeios.")}</p>
        <p className="meta">{BOOK_ID_NAMES[bookId] ?? bookId} {chapter}{line?.text && `, versículo ${line.verse}`}</p>
      </div>
      <Link href={`/biblia?book=${bookId}&chapter=${chapter}&version=${version}`} className="btn btn-main btn-big">{place ? "Continuar a leitura" : "Começar a ler"}</Link>
    </section>
  )
}

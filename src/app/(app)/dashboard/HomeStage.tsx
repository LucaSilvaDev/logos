"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { BookOpen, Brain, GraduationCap, HandHeart, NotebookPen } from "lucide-react"
import { Bead } from "@/components/Bead"
import { CardFan } from "@/components/CardFan"
import { FAN_OF_5 } from "@/lib/fan"
import { BOOK_ID_NAMES } from "@/lib/reading-plan"
import { titleWidth } from "@/lib/title-width"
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
function excerpt(text: string, max = 130) {
  return text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max)).replace(/[,;:.]$/, "")}…`
}

/** O lugar guardado na conta vale mais que o do aparelho; o versículo só o aparelho sabe. */
export function HomeStage({ greeting, saved, notes }: {
  greeting: string
  saved: Place | null
  /** A linha embaixo do nome de cada carta. */
  notes: { devocional: string; estudar: string; oracoes: string; memorizar: string }
}) {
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

  const name = BOOK_ID_NAMES[bookId] ?? bookId
  const title = `${name} ${chapter}`
  // Nome curto fica numa linha só com o capítulo; comprido, o capítulo desce.
  const lines = title.length <= 8 ? [title] : [name, String(chapter)]
  const href = `/biblia?book=${bookId}&chapter=${chapter}&version=${version}`

  const cards = [
    { href: "/devocional", name: "Devocional", note: notes.devocional, photo: "vale", icon: NotebookPen, tint: "#3ed598" },
    { href: "/estudo", name: "Estudar", note: notes.estudar, photo: "jerusalem", icon: GraduationCap, tint: "#f2b632" },
    { href, name: "Ler", note: line && place ? `${title}, versículo ${line.verse}` : title, photo: "mar", at: "76% 50%", icon: BookOpen, tint: "#b9b6ec" },
    { href: "/oracoes", name: "Orações", note: notes.oracoes, photo: "louvor", icon: HandHeart, tint: "#ee4d9b" },
    { href: "/memorizar", name: "Memorizar", note: notes.memorizar, photo: "deserto", icon: Brain, tint: "#b9b6ec" },
  ]

  return (
    <div className="home-stage">
      <section className="home-hero">
        <p className="home-hi">{greeting}</p>
        <h1 className="home-title" style={{ "--n": Math.max(...lines.map(titleWidth)).toFixed(2) } as React.CSSProperties}>
          {lines.map((l, i) => <span key={i}>{l}{i < lines.length - 1 && " "}</span>)}
        </h1>
        <p className="home-lead" data-ready={line !== null}>
          {line?.text || (place ? "Volte para onde você parou." : "O Evangelho que apresenta Cristo sem rodeios.")}
        </p>
        <Link href={href} className="btn btn-main btn-big">{place ? "Continuar a leitura" : "Começar a ler"}</Link>
      </section>

      <CardFan spread={FAN_OF_5} front={2} label="Ir para" className="home-fan">
        {cards.map(c => (
          <Link key={c.name} href={c.href} className="scene fan-card" draggable={false}>
            <Image src={`/images/cenas/${c.photo}-c.webp`} alt="" fill loading="eager" sizes="(max-width: 819px) 60vw, 360px" className="object-cover" style={{ objectPosition: c.at }} />
            <Bead icon={c.icon} tint={c.tint} />
            <span className="fan-title">{c.name}</span>
            <span className="fan-text">{c.note}</span>
          </Link>
        ))}
      </CardFan>
    </div>
  )
}

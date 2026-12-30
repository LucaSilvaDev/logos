"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import { WSC } from "@/lib/catechism"
import { BOOK_ID_NAMES } from "@/lib/reading-plan"
import { cn } from "@/lib/utils"

/** Frente e verso: a referência e o versículo, ou a pergunta e a resposta. */
export interface FlashCard { id: string; ref: string; text: string }

interface Deck { name: string; cards: FlashCard[]; left: FlashCard[]; restart: () => void }

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function MemorizarClient({ verses }: { verses: FlashCard[] }) {
  const [deck, setDeck] = useState<Deck | null>(null)
  const [flipped, setFlipped] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  function start(name: string, cards: FlashCard[], restart: () => void) {
    setDeck({ name, cards, left: shuffle(cards), restart })
    setFlipped(false)
  }

  const startMine = () => start("Meus versículos grifados", verses, startMine)
  const startCatechism = () => start("Breve Catecismo de Westminster", WSC.map(qa => ({ id: `wsc-${qa.n}`, ref: qa.q, text: qa.a })), startCatechism)
  async function startRandom() {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/memorizar/random?limit=10")
      const found: { book: string; chapter: number; verse: number; text: string }[] = res.ok ? await res.json() : []
      if (found.length === 0) throw new Error()
      start("Dez versículos ao acaso", found.map(v => {
        const ref = `${BOOK_ID_NAMES[v.book] ?? v.book} ${v.chapter}:${v.verse}`
        return { id: ref, ref, text: v.text }
      }), startRandom)
    } catch { setError("Os versículos não chegaram. Confira a conexão e tente de novo.") }
    setLoading(false)
  }

  /** Sabido sai do baralho; o que precisa de mais uma vez vai para o fim. */
  function answer(knew: boolean) {
    setDeck(d => d && { ...d, left: knew ? d.left.slice(1) : [...d.left.slice(1), d.left[0]] })
    setFlipped(false)
  }

  if (!deck) {
    return (
      <div className="page">
        <PageHeader of="/memorizar" title="Memorizar" description="Leia a referência, diga o versículo em voz alta e vire o cartão para conferir." />
        <section aria-label="Baralhos">
          <div className="tiles">
            {verses.length > 0 ? (
              <button type="button" className="scene min-h-90" onClick={startMine}>
                <DeckFace photo="mar" name="Meus versículos grifados" note={verses.length === 1 ? "1 cartão" : `${verses.length} cartões`} />
              </button>
            ) : (
              <Link href="/biblia" className="scene min-h-90">
                <DeckFace photo="mar" name="Meus versículos grifados" note="Grife um versículo na Bíblia e ele vira cartão aqui." />
              </Link>
            )}
            <button type="button" className="scene min-h-90" onClick={startCatechism}>
              <DeckFace photo="jerusalem" name="Breve Catecismo de Westminster" note={`${WSC.length} cartões`} />
            </button>
            <button type="button" className="scene min-h-90" onClick={startRandom} disabled={loading}>
              <DeckFace photo="deserto" name="Dez versículos ao acaso" note={loading ? "Buscando…" : "10 cartões"} />
            </button>
          </div>
          {error && <p role="alert" className="mt-4 text-bad">{error}</p>}
        </section>
      </div>
    )
  }

  const card = deck.left[0]
  const known = deck.cards.length - deck.left.length

  return (
    <div className="page page-narrow">
      <div className="desk-bar">
        <button type="button" onClick={() => setDeck(null)} className="btn btn-small"><ArrowLeft aria-hidden />Baralhos</button>
        <span className="chip" aria-live="polite">{known} de {deck.cards.length} de cor</span>
      </div>
      <div className="track mt-4!"><span style={{ transform: `scaleX(${known / deck.cards.length})` }} /></div>

      {card ? (
        <div className="mt-8!">
          <h1 className="sr-only">{deck.name}</h1>
          <Card key={`${card.id}-${deck.left.length}`} card={card} flipped={flipped} flip={() => setFlipped(f => !f)} answer={answer} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button type="button" className="btn btn-big px-4!" disabled={!flipped} onClick={() => answer(false)}>Mais uma vez</button>
            <button type="button" className="btn btn-main btn-big px-4!" disabled={!flipped} onClick={() => answer(true)}>Sei de cor</button>
          </div>
        </div>
      ) : (
        <div>
          <h1 className="page-title is-mid">Você passou por todos</h1>
          <p className="page-desc">{deck.name}: {deck.cards.length === 1 ? "1 cartão" : `${deck.cards.length} cartões`} de cor.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn btn-main" onClick={deck.restart} disabled={loading}>Fazer de novo</button>
            <button type="button" className="btn" onClick={() => setDeck(null)}>Escolher outro baralho</button>
          </div>
          {error && <p role="alert" className="mt-4 text-bad">{error}</p>}
        </div>
      )}
    </div>
  )
}

function DeckFace({ photo, name, note }: { photo: string; name: string; note: string }) {
  return (
    <>
      <Image src={`/images/cenas/${photo}-c.webp`} alt="" fill sizes="(max-width: 819px) 92vw, 400px" className="object-cover" />
      <span className="scene-title">{name}</span>
      <span className="scene-text">{note}</span>
    </>
  )
}

/** Toque vira. Depois de virado, arrastar para a direita é "sei de cor"; para a esquerda, "mais uma vez". */
function Card({ card, flipped, flip, answer }: { card: FlashCard; flipped: boolean; flip: () => void; answer: (knew: boolean) => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  const held = useRef({ id: -1, x: 0, dx: 0, moved: false })

  function place(dx: number, eased: boolean) {
    const el = ref.current
    if (!el) return
    el.style.transition = eased ? "transform 0.45s var(--ease-out)" : "none"
    el.style.transform = dx ? `translateX(${dx}px) rotate(${dx / 34}deg)` : ""
  }

  function release(e: React.PointerEvent) {
    const h = held.current
    if (h.id !== e.pointerId) return
    h.id = -1
    if (e.type === "pointerup" && Math.abs(h.dx) > 110) answer(h.dx > 0)
    else place(0, true)
  }

  return (
    <button
      ref={ref} type="button" aria-pressed={flipped} className={cn("flash", flipped && "is-flipped")}
      onClick={() => { if (!held.current.moved) flip() }}
      onPointerDown={e => { held.current = { id: flipped ? e.pointerId : -1, x: e.clientX, dx: 0, moved: false } }}
      onPointerMove={e => {
        const h = held.current
        if (h.id !== e.pointerId) return
        h.dx = e.clientX - h.x
        if (!h.moved && Math.abs(h.dx) < 6) return
        if (!h.moved) e.currentTarget.setPointerCapture(e.pointerId)
        h.moved = true
        place(h.dx, false)
      }}
      onPointerUp={release} onPointerCancel={release}
    >
      <span className="flash-face flash-front" aria-hidden={flipped}>
        <span className="section-title">{card.ref}</span>
        <span>Toque para conferir</span>
      </span>
      <span className="flash-face flash-back" aria-hidden={!flipped}>
        <span className="scripture">{card.text}</span>
        <span className="meta">{card.ref}</span>
      </span>
    </button>
  )
}

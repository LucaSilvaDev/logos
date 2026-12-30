import Link from "next/link"
import { BigTitle } from "@/components/layout/PageHeader"
import { Reel } from "@/components/Reel"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { PROPHETIC_BOOKS } from "@/lib/prophetic-books"
import { cn } from "@/lib/utils"

const TIMELINE_EVENTS = [
  { phase: "Presente", title: "Era da Igreja",         desc: "Período entre as duas vindas de Cristo. Missão mundial, sofrimento e perseverança dos santos." },
  { phase: "Futuro",   title: "Grande Tribulação",     desc: "Posição Pós-Trib: a Igreja permanece e é purificada. Anticristo reina brevemente por 3½ anos." },
  { phase: "Futuro",   title: "Segunda Vinda de Cristo",desc: "Cristo retorna nas nuvens com poder e glória. Ressurreição dos mortos. Arrebatamento (Pós-Trib)." },
  { phase: "Futuro",   title: "Milênio (1.000 anos)",  desc: "Reino milenial literal de Cristo na terra (Pré-Mil Histórico). Satanás acorrentado. Paz e justiça." },
  { phase: "Futuro",   title: "Julgamento Final",      desc: "Libertação final de Satanás. Grande Trono Branco. Ressurreição dos ímpios. Julgamento eterno." },
  { phase: "Eterno",   title: "Nova Criação",          desc: "Novos céus e nova terra. Nova Jerusalém. Deus habita com os Seus para sempre. Shalom eterno." },
]

const POSITION_NOTES = [
  { label: "Pós-Tribulacionista",    desc: "A Igreja passa pela tribulação e é arrebatada ao final, quando Cristo retorna." },
  { label: "Pré-Milenista Histórico",desc: "Cristo retorna antes de um reino literal de 1.000 anos na terra." },
  { label: "Sem arrebatamento secreto",desc: "A ideia de um arrebatamento antes da tribulação é rejeitada por não vir do texto." },
]

const TOTAL = PROPHETIC_BOOKS.reduce((sum, b) => sum + b.chapters.length, 0)

export default async function EscatologiaPage() {
  const session = await auth()
  const notes = await db.eschatologyNote.findMany({
    where: { userId: session!.user!.id! },
    select: { book: true, chapter: true },
  })
  const studied = new Set(notes.map(n => `${n.book}-${n.chapter}`))

  return (
    <div className="page">
      <header>
        <BigTitle of="/escatologia">Escatologia</BigTitle>
        <p className="page-desc">
          {notes.length === 0
            ? `${TOTAL} capítulos proféticos para estudar, um por vez.`
            : `${notes.length} de ${TOTAL} capítulos proféticos estudados.`}
        </p>
        {notes.length > 0 && <div className="track mt-8"><span style={{ transform: `scaleX(${Math.min(1, notes.length / TOTAL)})` }} /></div>}
      </header>

      <section aria-label="Capítulos proféticos" className="gap-3.5 [columns:20rem]">
        {PROPHETIC_BOOKS.map(({ book, chapters }) => (
          <div key={book} className="glass mb-3.5 break-inside-avoid">
            <h2 className="tile-title">{book}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {chapters.map(ch => {
                const done = studied.has(`${book}-${ch}`)
                return (
                  <li key={ch}>
                    <Link
                      href={`/escatologia/${encodeURIComponent(book)}/${ch}`} aria-label={`${book} ${ch}${done ? ", estudado" : ""}`}
                      className={cn("chip min-w-11 px-2.5! tabular-nums", done && "chip-on")}
                    >{ch}</Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </section>

      <Reel title="A ordem dos acontecimentos">
        {TIMELINE_EVENTS.map(e => (
          <li key={e.title} className="tile min-h-64">
            <h3 className="tile-title">{e.title}</h3>
            <p className="mt-2.5 text-soft">{e.desc}</p>
            <p className="mt-auto pt-5 font-semibold">{e.phase}</p>
          </li>
        ))}
      </Reel>

      <section>
        <h2 className="section-title mb-4">A leitura adotada aqui</h2>
        <dl className="tiles">
          {POSITION_NOTES.map(p => (
            <div key={p.label} className="tile">
              <dt className="tile-title">{p.label}</dt>
              <dd className="mt-2.5 text-soft">{p.desc}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  )
}

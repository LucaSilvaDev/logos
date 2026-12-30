import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { BigTitle } from "@/components/layout/PageHeader"
import { auth } from "@/lib/auth"
import { shortDay } from "@/lib/dates"
import { db } from "@/lib/db"
import { BOOK_ID_NAMES } from "@/lib/reading-plan"
import { BOOK_DESC, NOTE_TYPES, noteRef } from "@/lib/study-notes"
import { QuickNotePanel } from "./QuickNotePanel"

export default async function EstudoLivroPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const name = BOOK_ID_NAMES[id]
  if (!name) notFound()
  const session = await auth()
  const notes = await db.studyNote.findMany({
    where: { userId: session!.user!.id!, book: name },
    orderBy: [{ chapter: "asc" }, { verse: "asc" }, { updatedAt: "desc" }],
    select: { id: true, title: true, book: true, chapter: true, verse: true, type: true, updatedAt: true },
  })

  return (
    <div className="page">
      <div className="desk-bar">
        <Link href="/estudo" className="btn btn-small"><ArrowLeft aria-hidden />Estudar</Link>
        <Link href={`/biblia?book=${id}&chapter=1`} className="btn btn-main btn-small">Ler {name}</Link>
      </div>
      <header>
        <BigTitle>{name}</BigTitle>
        <p className="page-desc">{BOOK_DESC[id]}</p>
      </header>

      <QuickNotePanel bookName={name} />

      <section>
        <h2 className="section-title mb-4">Notas</h2>
        {notes.length === 0 ? (
          <p className="page-desc mt-0!">Nenhuma nota em {name} ainda.</p>
        ) : (
          <div className="tiles">
            {notes.map(n => (
              <Link key={n.id} href={`/estudo/${n.id}`} className="tile min-h-44">
                <h3 className="tile-title line-clamp-3">{n.title}</h3>
                <p className="mt-auto pt-5 font-semibold">{noteRef(n)}</p>
                <p className="meta flex justify-between gap-4"><span>{NOTE_TYPES[n.type] ?? n.type}</span><span>{shortDay(n.updatedAt)}</span></p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

import Link from "next/link"
import { PageHeader } from "@/components/layout/PageHeader"
import { auth } from "@/lib/auth"
import { AT_GROUPS, BOOK_CATEGORIES, NT_GROUPS } from "@/lib/bible-categories"
import { shortDay } from "@/lib/dates"
import { db } from "@/lib/db"
import { BOOK_ID_NAMES } from "@/lib/reading-plan"
import { NOTE_TYPES, noteRef } from "@/lib/study-notes"

const TESTAMENTS = [
  { title: "Antigo Testamento", groups: AT_GROUPS },
  { title: "Novo Testamento", groups: NT_GROUPS },
]

export default async function EstudoPage() {
  const session = await auth()
  const userId = session!.user!.id!

  const [notes, counts] = await Promise.all([
    db.studyNote.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, book: true, chapter: true, verse: true, type: true, updatedAt: true },
    }),
    db.studyNote.groupBy({ by: ["book"], where: { userId }, _count: true }),
  ])
  const total = counts.reduce((sum, c) => sum + c._count, 0)
  const countOf = new Map(counts.map(c => [c.book, c._count]))
  const notesIn = (id: string) => countOf.get(BOOK_ID_NAMES[id]) ?? 0

  return (
    <div className="page">
      <PageHeader
        of="/estudo" title="Estudar"
        description={total === 0 ? "Escolha um livro para ver o contexto e escrever suas notas." : undefined}
        action={<Link href="/estudo/nova" className="btn btn-main btn-big">Nova nota</Link>}
      />

      {notes.length > 0 && (
        <section>
          <h2 className="section-title mb-4">Notas recentes</h2>
          <div className="tiles">
            {notes.map(n => (
              <Link key={n.id} href={`/estudo/${n.id}`} className="tile min-h-44">
                <h3 className="tile-title line-clamp-3">{n.title}</h3>
                <p className="mt-auto pt-5 font-semibold">{noteRef(n)}</p>
                <p className="meta flex justify-between gap-4"><span>{NOTE_TYPES[n.type] ?? n.type}</span><span>{shortDay(n.updatedAt)}</span></p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {TESTAMENTS.map(({ title, groups }) => (
        <section key={title}>
          <h2 className="section-title mb-4">{title}</h2>
          <div className="grid gap-3.5 lg:grid-cols-2">
            {groups.map(group => (
              <div key={group.category} className="glass">
                <h3 className="tile-title">{BOOK_CATEGORIES[group.category].label}</h3>
                <p className="mt-1 text-soft">{BOOK_CATEGORIES[group.category].desc}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {group.ids.map(id => (
                    <li key={id}>
                      <Link href={`/estudo/livro/${id}`} className="chip">
                        {BOOK_ID_NAMES[id]}
                        {notesIn(id) > 0 && (
                          <span className="-mr-2 grid h-6 min-w-6 place-items-center rounded-full bg-accent px-1.5 text-[13px] font-bold text-[#17121f]">
                            {notesIn(id)}<span className="sr-only">{notesIn(id) === 1 ? " nota" : " notas"}</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

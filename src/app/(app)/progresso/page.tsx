import Link from "next/link"
import { BigTitle } from "@/components/layout/PageHeader"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { BOOKS } from "@/lib/reading-plan"

export const metadata = { title: "Progresso, Selah" }

const TOTAL = BOOKS.reduce((sum, b) => sum + b.chapters, 0)
const TESTAMENTS = [
  { title: "Antigo Testamento", books: BOOKS.filter(b => b.testament === "AT") },
  { title: "Novo Testamento", books: BOOKS.filter(b => b.testament === "NT") },
]

export default async function ProgressoPage() {
  const session = await auth()
  const reads = await db.chapterRead.findMany({
    where: { userId: session!.user!.id! },
    select: { book: true, chapter: true },
  })

  const readOf = new Map<string, Set<number>>()
  for (const r of reads) readOf.set(r.book, (readOf.get(r.book) ?? new Set()).add(r.chapter))
  const share = reads.length / TOTAL

  return (
    <div className="page">
      <header>
        <BigTitle of="/progresso">{reads.length === 0 ? "Progresso" : `${(share * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}% da Bíblia`}</BigTitle>
        <p className="page-desc">
          {reads.length === 0
            ? "Marque um capítulo como lido no fim dele e ele acende aqui."
            : `${reads.length.toLocaleString("pt-BR")} de ${TOTAL.toLocaleString("pt-BR")} capítulos lidos.`}
        </p>
        <div className="track mt-8"><span style={{ transform: `scaleX(${share && Math.max(share, 0.006)})` }} /></div>
      </header>

      {TESTAMENTS.map(({ title, books }) => (
        <section key={title}>
          <h2 className="section-title mb-4">{title}</h2>
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {books.map(book => {
              const read = readOf.get(book.id) ?? new Set<number>()
              const next = Array.from({ length: book.chapters }, (_, i) => i + 1).find(c => !read.has(c)) ?? 1
              return (
                <li key={book.id}>
                  <Link href={`/biblia?book=${book.id}&chapter=${next}`} className="tile gap-3 rounded-[26px]! px-6! py-4!">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="row-title">{book.name}</span>
                      <span className="meta shrink-0 tabular-nums">
                        {read.size === book.chapters ? "Completo" : read.size ? `${read.size} de ${book.chapters}` : book.chapters}
                      </span>
                    </span>
                    {/* Um traço por capítulo: aceso, já lido. */}
                    <svg viewBox={`0 0 ${book.chapters} 1`} preserveAspectRatio="none" className="h-2 w-full rounded-full text-white/20" aria-hidden>
                      <rect width={book.chapters} height="1" fill="currentColor" />
                      {[...read].map(c => <rect key={c} x={c - 1} width="1" height="1" className="fill-accent" />)}
                    </svg>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

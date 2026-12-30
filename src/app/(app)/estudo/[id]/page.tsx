import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { BiblicalContent } from "@/components/BiblicalContent"
import { BigTitle } from "@/components/layout/PageHeader"
import { PdfDownloadButton } from "@/components/PdfDownloadButton"
import { auth } from "@/lib/auth"
import { bibleHref } from "@/lib/bible-ref"
import { longDay } from "@/lib/dates"
import { db } from "@/lib/db"
import { NOTE_TYPES, noteRef } from "@/lib/study-notes"

export default async function NotaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  const page = await db.studyNote.findFirst({ where: { id, userId: session!.user!.id! } })
  if (!page) notFound()

  const ref = noteRef(page)
  const facts = [NOTE_TYPES[page.type] ?? page.type, longDay(page.updatedAt)]
  const href = ref && bibleHref(ref)

  return (
    <article className="page page-narrow">
      <div className="desk-bar">
        <Link href="/estudo" className="btn btn-small"><ArrowLeft aria-hidden />Estudar</Link>
        <div className="flex gap-2">
          <PdfDownloadButton href={`/api/estudo/${id}/pdf`} />
          <Link href={`/estudo/${id}/editar`} className="btn btn-small">Editar</Link>
        </div>
      </div>
      <header>
        <BigTitle className="is-mid">{page.title}</BigTitle>
        <p className="meta mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-1">
          {ref && (href ? <Link href={href} className="link text-strong">{ref}</Link> : <span>{ref}</span>)}
          {facts.map(f => <span key={f}>{f}</span>)}
        </p>
      </header>
      <BiblicalContent html={page.content} className="prose-devotional sheet mt-8! whitespace-pre-line" />
    </article>
  )
}

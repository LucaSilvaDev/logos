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

export default async function DevocionalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  const page = await db.devotional.findFirst({ where: { id, userId: session!.user!.id! } })
  if (!page) notFound()

  const ref = page.bibleRef
  const href = ref && bibleHref(ref)

  return (
    <article className="page page-narrow">
      <div className="desk-bar">
        <Link href="/devocional" className="btn btn-small"><ArrowLeft aria-hidden />Devocional</Link>
        <div className="flex gap-2">
          <PdfDownloadButton href={`/api/devocional/${id}/pdf`} />
          <Link href={`/devocional/${id}/editar`} className="btn btn-small">Editar</Link>
        </div>
      </div>
      <header>
        <BigTitle className="is-mid">{page.title}</BigTitle>
        <p className="meta mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-1">
          {ref && (href ? <Link href={href} className="link text-strong">{ref}</Link> : <span>{ref}</span>)}
          <span>{longDay(page.createdAt)}</span>
          {page.tags?.split(",").filter(Boolean).map(t => <span key={t}>#{t}</span>)}
        </p>
      </header>
      <BiblicalContent html={page.content} className="prose-devotional sheet mt-8! whitespace-pre-line" />
    </article>
  )
}

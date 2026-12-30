import Image from "next/image"
import Link from "next/link"
import { PageHeader } from "@/components/layout/PageHeader"
import { auth } from "@/lib/auth"
import { shortDayYear } from "@/lib/dates"
import { db } from "@/lib/db"
import { htmlToText } from "@/lib/pdf/html-to-nodes"
import { cn } from "@/lib/utils"

const tagsOf = (tags: string | null) => tags?.split(",").filter(Boolean) ?? []
const opening = (html: string) => htmlToText(html).slice(0, 220)

export default async function DevocionalPage({ searchParams }: { searchParams: Promise<{ tag?: string }> }) {
  const session = await auth()
  const { tag: activeTag } = await searchParams

  const all = await db.devotional.findMany({
    where: { userId: session!.user!.id! },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, bibleRef: true, tags: true, createdAt: true, content: true },
  })
  const tags = [...new Set(all.flatMap(d => tagsOf(d.tags)))].sort()
  const shown = activeTag ? all.filter(d => tagsOf(d.tags).includes(activeTag)) : all
  const [latest, ...older] = shown

  return (
    <div className="page">
      <PageHeader
        of="/devocional" title="Devocional"
        description={all.length === 0 ? "Um lugar para escrever o que o texto disse a você." : undefined}
        action={<Link href="/devocional/novo" className="btn btn-main btn-big">Escrever</Link>}
      />

      {tags.length > 0 && (
        <nav className="flex flex-wrap gap-2" aria-label="Filtrar por marcador">
          <Link href="/devocional" className={cn("chip", !activeTag && "chip-on")} aria-current={!activeTag || undefined}>Todos</Link>
          {tags.map(t => (
            <Link key={t} href={activeTag === t ? "/devocional" : `/devocional?tag=${encodeURIComponent(t)}`} className={cn("chip", activeTag === t && "chip-on")} aria-current={activeTag === t || undefined}>
              #{t}
            </Link>
          ))}
        </nav>
      )}

      {all.length === 0 ? (
        <figure className="glass max-w-3xl">
          <blockquote className="scripture">
            Medita nisto, emprega-te totalmente nisso, para que o teu aproveitamento seja manifesto a todos.
          </blockquote>
          <figcaption className="meta mt-3">1 Timóteo 4:15</figcaption>
        </figure>
      ) : !latest ? (
        <p className="page-desc">Nenhuma página com #{activeTag}. <Link href="/devocional" className="link text-strong">Ver todas</Link></p>
      ) : (
        <div className="tiles">
          <Link href={`/devocional/${latest.id}`} className="scene col-span-full min-h-88">
            <Image src="/images/cenas/vale.webp" alt="" fill preload sizes="(max-width: 1240px) 94vw, 1240px" className="object-cover" />
            <h2 className="section-title max-w-[18em]">{latest.title}</h2>
            {opening(latest.content) && <p className="scene-text mt-2 line-clamp-2 max-w-[38em] text-[17px]">{opening(latest.content)}</p>}
            <Facts page={latest} className="text-white/90" />
          </Link>
          {older.map(d => (
            <Link key={d.id} href={`/devocional/${d.id}`} className="tile min-h-56">
              <h2 className="tile-title">{d.title}</h2>
              {opening(d.content) && <p className="mt-2 mb-4 line-clamp-3 text-soft">{opening(d.content)}</p>}
              <Facts page={d} className="mt-auto" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

function Facts({ page, className }: { page: { bibleRef: string | null; tags: string | null; createdAt: Date }; className: string }) {
  return (
    <p className={cn("meta flex flex-wrap gap-x-4 pt-3", className)}>
      {page.bibleRef && <span className="font-semibold text-strong">{page.bibleRef}</span>}
      <span>{shortDayYear(page.createdAt)}</span>
      {tagsOf(page.tags).map(t => <span key={t}>#{t}</span>)}
    </p>
  )
}

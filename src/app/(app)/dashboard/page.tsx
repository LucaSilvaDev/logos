import Link from "next/link"
import { auth } from "@/lib/auth"
import { bibleHref } from "@/lib/bible-ref"
import { getDailyVerse } from "@/lib/daily-verse"
import { greeting, nearDay } from "@/lib/dates"
import { db } from "@/lib/db"
import { getPassage, PLAN_CONFIG } from "@/lib/reading-plan"
import { HomeStage } from "./HomeStage"
import "./home.css"

const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user!.id!
  const firstName = session?.user?.name?.trim().split(" ")[0]
  const verse = getDailyVerse()

  const [saved, profile, daysDone, lastPage, open, answered, notes, highlights] = await Promise.all([
    db.lastReadPosition.findUnique({ where: { userId }, select: { bookId: true, chapter: true, version: true } }),
    db.userProfile.findUnique({ where: { userId }, select: { readingPlanType: true } }),
    db.readingPlanProgress.count({ where: { userId } }),
    db.devotional.findFirst({ where: { userId }, orderBy: { createdAt: "desc" }, select: { createdAt: true } }),
    db.prayer.count({ where: { userId, answered: false } }),
    db.prayer.count({ where: { userId, answered: true } }),
    db.studyNote.count({ where: { userId } }),
    db.highlight.count({ where: { userId } }),
  ])
  const plan = profile?.readingPlanType ? PLAN_CONFIG[profile.readingPlanType] : null
  const day = Math.min(daysDone + 1, plan?.days ?? 1)

  return (
    <div className="home">
      <HomeStage
        greeting={firstName ? `${greeting()}, ${firstName}` : greeting()}
        saved={saved}
        notes={{
          devocional: lastPage ? nearDay(lastPage.createdAt) : "Escreva hoje",
          estudar: notes ? many(notes, "nota", "notas") : "Livro a livro",
          oracoes: open ? many(open, "pedido", "pedidos") : answered ? many(answered, "resposta", "respostas") : "Só você vê",
          memorizar: highlights ? many(highlights, "versículo", "versículos") : "Sem olhar",
        }}
      />

      <div className="home-below">
        <Link href={bibleHref(verse.ref) ?? "/biblia"} className="home-word">
          <blockquote data-long={verse.text.length > 110}>{verse.text}</blockquote>
          <p className="meta">{verse.ref}, a palavra de hoje</p>
        </Link>
        <Link href="/plano" className="home-plan">
          <p className="home-plan-today">{plan ? getPassage(profile!.readingPlanType!, day) : "Escolher um plano"}</p>
          <p className="meta">{plan ? `Dia ${day} de ${plan.days}` : "Um trecho por dia"}</p>
          {plan && <div className="track track-big"><span style={{ transform: `scaleX(${Math.max(0.05, Math.min(1, daysDone / plan.days))})` }} /></div>}
        </Link>
      </div>
    </div>
  )
}

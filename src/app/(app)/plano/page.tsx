import Link from "next/link"
import { BigTitle, PageHeader } from "@/components/layout/PageHeader"
import { auth } from "@/lib/auth"
import { bibleHref } from "@/lib/bible-ref"
import { longDay, shortDay } from "@/lib/dates"
import { db } from "@/lib/db"
import { getPassage, PLAN_CONFIG } from "@/lib/reading-plan"
import CancelPlan from "./CancelPlan"
import PlanSetup from "./PlanSetup"

const PLANS = Object.entries(PLAN_CONFIG).map(([id, cfg]) => ({
  id,
  label: cfg.label,
  days: cfg.days,
  desc: planDesc(id),
}))

function planDesc(id: string) {
  const map: Record<string, string> = {
    "1y":    "Bíblia completa, 3 a 4 capítulos por dia",
    "6m":    "Bíblia completa, cerca de 6 capítulos por dia",
    "nt-3m": "Cerca de 3 capítulos por dia",
    "nt-1m": "Cerca de 9 capítulos por dia",
    "ot-1y": "2 a 3 capítulos por dia",
    "ot-6m": "Cerca de 5 capítulos por dia",
    "salmos":"Os 150 salmos, 5 por dia",
    "evang": "Mateus, Marcos, Lucas e João",
  }
  return map[id] ?? ""
}


export default async function PlanoPage() {
  const session = await auth()
  const userId = session!.user!.id!
  const profile = await db.userProfile.findUnique({ where: { userId } })
  const planType = profile?.readingPlanType

  if (!planType) {
    return (
      <div className="page">
        <PageHeader of="/plano" title="Plano" description="Escolha um ritmo. Dá para trocar quando quiser." />
        <PlanSetup plans={PLANS} />
      </div>
    )
  }

  const [done, recent] = await Promise.all([
    db.readingPlanProgress.count({ where: { userId } }),
    db.readingPlanProgress.findMany({
      where: { userId },
      orderBy: { completedAt: "desc" },
      take: 7,
      include: { readingDay: { select: { passages: true } } },
    }),
  ])
  const { days, label } = PLAN_CONFIG[planType] ?? { days: 365, label: planType }
  const finished = done >= days
  const today = getPassage(planType, done + 1)

  return (
    <div className="page">
      <header>
        <BigTitle of="/plano">{finished ? "Plano concluído" : today}</BigTitle>
        <p className="page-desc">{finished ? label : `Leitura de hoje, ${longDay(new Date())}`}</p>
        {!finished && (
          <form action="/api/plano/concluir" method="POST" className="mt-8 flex flex-wrap gap-3">
            <Link href={bibleHref(today) ?? "/biblia"} className="btn btn-main btn-big">Ler agora</Link>
            <button type="submit" className="btn btn-big">Já li</button>
          </form>
        )}
      </header>

      <section className="glass">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 className="section-title">Dia {Math.min(done + 1, days)} de {days}</h2>
          <span className="text-soft">{label}, {Math.round((done / days) * 100)}% feito</span>
        </div>
        <div className="track"><span style={{ transform: `scaleX(${Math.min(1, done / days)})` }} /></div>
      </section>

      {recent.length > 0 && (
        <section>
          <h2 className="section-title mb-4">Últimas leituras</h2>
          <div className="rows md:grid-cols-2">
            {recent.map(p => (
              <Link key={p.id} href={bibleHref(p.readingDay.passages) ?? "/biblia"} className="row">
                <span className="row-title">{p.readingDay.passages}</span>
                <span className="meta shrink-0">{shortDay(p.completedAt)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <CancelPlan />
    </div>
  )
}

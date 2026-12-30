import Image from "next/image"
import Link from "next/link"
import { auth } from "@/lib/auth"
import { greeting } from "@/lib/dates"
import { db } from "@/lib/db"
import { getPassage, PLAN_CONFIG } from "@/lib/reading-plan"
import { HomeStage } from "./HomeStage"
import "./home.css"

const PORTS = [
  { href: "/devocional", name: "Devocional", photo: "vale" },
  { href: "/oracoes", name: "Orações", photo: "louvor" },
  { href: "/estudo", name: "Estudar", photo: "jerusalem" },
  { href: "/memorizar", name: "Memorizar", photo: "deserto" },
]

export default async function DashboardPage() {
  const session = await auth()
  const userId = session!.user!.id!
  const firstName = session?.user?.name?.trim().split(" ")[0]

  const [saved, profile, daysDone] = await Promise.all([
    db.lastReadPosition.findUnique({ where: { userId }, select: { bookId: true, chapter: true, version: true } }),
    db.userProfile.findUnique({ where: { userId }, select: { readingPlanType: true } }),
    db.readingPlanProgress.count({ where: { userId } }),
  ])
  const plan = profile?.readingPlanType ? PLAN_CONFIG[profile.readingPlanType] : null
  const day = Math.min(daysDone + 1, plan?.days ?? 1)

  return (
    <div className="home">
      <HomeStage greeting={firstName ? `${greeting()}, ${firstName}` : greeting()} saved={saved} />

      <div className="home-day">
        <div className="home-sun">
          {/* O sol sobe com os dias lidos do plano: nasce à esquerda e se põe no último dia. */}
          <svg viewBox="0 0 610 305" fill="none" aria-hidden style={{ "--p": plan ? Math.min(1, daysDone / plan.days).toFixed(4) : 0 } as React.CSSProperties}>
            <defs>
              <radialGradient id="sun-glow"><stop offset="0" stopColor="#f06a35" stopOpacity="0.62" /><stop offset="1" stopColor="#f06a35" stopOpacity="0" /></radialGradient>
              <radialGradient id="sun-disc"><stop offset="0.2" stopColor="#ff9a70" /><stop offset="1" stopColor="#f06a35" /></radialGradient>
            </defs>
            <path d="M0,305 A305,305 0 0 1 610,305" stroke="rgba(255,255,255,0.42)" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 11" />
            <path className="home-sun-path" d="M0,305 A305,305 0 0 1 610,305" pathLength="1" stroke="#fff" strokeWidth="3" />
            <g className="home-sun-disc"><circle cy="305" r="92" fill="url(#sun-glow)" /><circle cy="305" r="21" fill="url(#sun-disc)" /></g>
          </svg>
          <p className="home-word">A presença de Deus é o sentido da vida e o anseio mais profundo do coração humano.</p>
          <Link href="/plano" className="home-plan">
            {plan ? getPassage(profile!.readingPlanType!, day) : "Escolher um plano"}
            <span className="meta">{plan ? `Dia ${day} de ${plan.days}` : "Um trecho por dia"}</span>
          </Link>
        </div>

        <nav className="home-ports" aria-label="Seus lugares">
          {PORTS.map(p => (
            <Link key={p.href} href={p.href}>
              <span><Image src={`/images/cenas/${p.photo}-c.webp`} alt="" fill loading="eager" sizes="120px" className="object-cover" /></span>
              {p.name}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  )
}

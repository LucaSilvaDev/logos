import Image from "next/image"
import Link from "next/link"
import { Brain, Clock, GraduationCap, HandHeart, NotebookPen } from "lucide-react"
import { Bead } from "@/components/Bead"
import { CardFan } from "@/components/CardFan"
import { Backdrop } from "@/components/layout/Backdrop"
import { FAN_OF_7 } from "@/lib/fan"
import { JOHN_1 } from "./john-1"
import { SampleBook } from "./SampleBook"
import "./landing.css"

const MORE = [
  { name: "Plano de leitura", photo: "mar",       at: "76% 50%", icon: Clock,         tint: "#f2b632", what: "A Bíblia em um ano, o Novo Testamento em 90 dias e outros seis ritmos." },
  { name: "Devocional",       photo: "vale",      at: "60% 50%", icon: NotebookPen,   tint: "#3ed598", what: "O que o texto disse a você, escrito e ligado aos versículos." },
  { name: "Orações",          photo: "louvor",    at: "50% 50%", icon: HandHeart,     tint: "#ee4d9b", what: "Seus pedidos, só seus, e o dia em que cada um foi respondido." },
  { name: "Memorizar",        photo: "deserto",   at: "78% 50%", icon: Brain,         tint: "#b9b6ec", what: "Os versículos que você grifou viram cartões para dizer sem olhar." },
  { name: "Estudar",          photo: "jerusalem", at: "40% 50%", icon: GraduationCap, tint: "#f06a35", what: "Notas por livro, capítulo e versículo, sempre perto do texto." },
]

const photo = (name: string, at: string) => (
  <div key={name + at} className="scene fan-card">
    <Image src={`/images/cenas/${name}-c.webp`} alt="" fill loading="eager" sizes="(max-width: 819px) 60vw, 320px" className="object-cover" style={{ objectPosition: at }} />
  </div>
)

export function Landing() {
  return (
    <>
      <Backdrop view="blur" />
      <header className="topbar">
        <Link href="/" className="wordmark">Selah</Link>
        <nav className="flex items-center gap-2" aria-label="Conta">
          <Link href="/entrar" className="btn btn-small btn-bare">Entrar</Link>
          <Link href="/cadastro" className="btn btn-small max-sm:hidden">Criar conta</Link>
        </nav>
      </header>

      <main className="lp">
        <section className="lp-hero">
          <h1>Leia a Bíblia <br className="max-sm:hidden" />virando a página</h1>
          <div className="lp-act">
            <p>Grife, anote e volte amanhã ao mesmo versículo.</p>
            <Link href="/cadastro" className="btn btn-main btn-big">Criar conta e começar</Link>
          </div>
          <CardFan spread={FAN_OF_7} front={3} className="lp-fan">
            {photo("vale", "30% 50%")}
            {photo("louvor", "50% 50%")}
            {photo("mar", "76% 50%")}
            <div className="lp-leaf">
              <p className="lp-leaf-top"><span>João</span><span>1</span></p>
              {JOHN_1.slice(0, 3).map(v => <p key={v.number}><sup>{v.number}</sup>{v.text}</p>)}
            </div>
            {photo("vale", "74% 50%")}
            {photo("jerusalem", "62% 50%")}
            {photo("deserto", "80% 50%")}
          </CardFan>
        </section>

        <section className="lp-try" aria-labelledby="experimente">
          <h2 id="experimente" className="page-title is-mid">Vire uma página</h2>
          <p className="page-desc">Este é o leitor de verdade, aberto em João 1. Puxe a folha para virar e toque num versículo para grifar.</p>
          <SampleBook />
        </section>

        <section className="lp-more" aria-labelledby="tambem">
          <h2 id="tambem" className="page-title is-mid">Ao lado do livro</h2>
          <ul>
            {MORE.map(item => (
              <li key={item.name} className="scene">
                <Image src={`/images/cenas/${item.photo}-c.webp`} alt="" fill sizes="(max-width: 819px) 92vw, 58vw" className="object-cover" style={{ objectPosition: item.at }} />
                <Bead icon={item.icon} tint={item.tint} />
                <h3 className="scene-title">{item.name}</h3>
                <p className="scene-text">{item.what}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="lp-end">
          <h2>Comece por João 1</h2>
          <Link href="/cadastro" className="btn btn-main btn-big">Criar conta e começar</Link>
        </section>
      </main>

      <footer className="lp-foot">
        <p className="meta">
          Selah é a pausa marcada nos salmos. Texto de João 1: Bíblia Livre, de Diego Santos, Mario Sérgio e Marco Teles,{" "}
          <a href="https://creativecommons.org/licenses/by/3.0/br/" className="underline underline-offset-4">CC BY 3.0 BR</a>. Fotos: Unsplash.
        </p>
      </footer>
    </>
  )
}

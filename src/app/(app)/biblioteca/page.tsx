import Link from "next/link"
import { PageHeader } from "@/components/layout/PageHeader"
import { Reel } from "@/components/Reel"
import { bibleHref } from "@/lib/bible-ref"
import { WSC } from "@/lib/catechism"

const TULIP = [
  {
    letter: "T",
    title: "Depravação Total",
    english: "Total depravity",
    desc: "O pecado afeta cada aspecto do ser humano, intelecto, vontade, emoções. O homem não busca a Deus por si mesmo; é espiritualmente morto.",
    refs: ["Gênesis 6:5", "Jeremias 17:9", "Romanos 3:10–18", "Efésios 2:1–3"],
  },
  {
    letter: "U",
    title: "Eleição Incondicional",
    english: "Unconditional election",
    desc: "Deus escolhe Seu povo não com base em fé ou obras previstas, mas somente por Sua boa vontade e misericórdia soberana antes da fundação do mundo.",
    refs: ["Efésios 1:4–5", "Romanos 9:11–16", "João 15:16", "2 Timóteo 1:9"],
  },
  {
    letter: "L",
    title: "Expiação Particular",
    english: "Limited atonement",
    desc: "Cristo morreu intencionalmente para salvar com certeza Seus eleitos. Seu sangue realmente expía e garante a salvação de todos pelos quais foi derramado.",
    refs: ["João 10:11,15", "Efésios 5:25", "Isaías 53:8", "João 17:9"],
  },
  {
    letter: "I",
    title: "Graça Irresistível",
    english: "Irresistible grace",
    desc: "O Espírito Santo opera eficazmente no coração dos eleitos, vencendo sua resistência e inclinando a vontade para que venham a Cristo de bom grado.",
    refs: ["João 6:37,44", "Filipenses 2:13", "Ezequiel 36:26–27", "Atos 13:48"],
  },
  {
    letter: "P",
    title: "Perseverança dos Santos",
    english: "Perseverance of the saints",
    desc: "Os verdadeiramente regenerados são guardados por Deus e perseveram na fé até o fim. Não pela força humana, mas pelo poder de Deus que os sustenta.",
    refs: ["João 10:28–29", "Filipenses 1:6", "Romanos 8:38–39", "1 Pedro 1:5"],
  },
]

const WESTMINSTER = [
  { cap: "I",      title: "Das Sagradas Escrituras", summary: "A Bíblia é a única regra infalível de fé e prática. Nela Deus revelou completamente Sua vontade para a salvação." },
  { cap: "II",     title: "De Deus e da Santíssima Trindade", summary: "Há um só Deus vivo e verdadeiro, eterno, infinito, perfeito em toda santidade. Três pessoas: Pai, Filho e Espírito Santo." },
  { cap: "III",    title: "Do Decreto Eterno de Deus", summary: "Deus decretou soberanamente tudo o que acontece, para Sua própria glória, sem ser autor do pecado." },
  { cap: "VI",     title: "Da Queda do Homem, do Pecado", summary: "Adão transgrediu e caiu. Toda a humanidade pecou nele. Todos nascem com natureza corrompida." },
  { cap: "VIII",   title: "De Cristo, o Mediador", summary: "O Filho eterno assumiu natureza humana, sendo verdadeiro Deus e verdadeiro homem. Cumpriu a lei e expiou o pecado." },
  { cap: "X",      title: "Da Vocação Eficaz", summary: "Todos os eleitos são eficazmente chamados pelo Espírito, iluminados e renovados, vindo a Cristo livremente." },
  { cap: "XI",     title: "Da Justificação", summary: "Deus declara justos os eleitos, imputando a justiça de Cristo. A justificação é pela fé somente, não pelas obras." },
  { cap: "XVII",   title: "Da Perseverança dos Santos", summary: "Os que são chamados e justificados perseveram na graça até o fim. Nunca cairão totalmente da graça salvadora." },
  { cap: "XXV",    title: "Da Igreja", summary: "A Igreja universal inclui todos os eleitos de todos os tempos. A Igreja visível é o reino do Senhor Jesus Cristo no mundo." },
  { cap: "XXXIII", title: "Do Juízo Final", summary: "Deus fixou um dia para julgar o mundo por Cristo. Os justos herdarão a vida eterna; os ímpios, o castigo eterno." },
]

const QUOTES = [
  { author: "João Calvino",    text: "Nossa sabedoria consiste em duas partes: o conhecimento de Deus e o conhecimento de nós mesmos.", source: "Institutas, I.1.1" },
  { author: "Jonathan Edwards",text: "A resolução de não fazer coisa alguma por motivo de timidez, mas somente para a glória de Deus é o grande princípio do qual todos os outros devem fluir.", source: "Resoluções" },
  { author: "John Owen",       text: "Mortifiquem o pecado ou ele os matará.", source: "Da Mortificação do Pecado" },
  { author: "R.C. Sproul",     text: "Deus não está tentando fazer o melhor de uma situação difícil. Deus é o Senhor soberano da história.", source: "A Santidade de Deus" },
  { author: "Richard Sibbes",  text: "Há mais misericórdia em Cristo do que pecado em nós.", source: "O Caniço Ferido" },
  { author: "John Piper",      text: "Deus é mais glorificado em nós quando somos mais satisfeitos Nele.", source: "Desiring God" },
  { author: "Thomas Watson",   text: "O pecado é o inferno em miniatura.", source: "A Body of Divinity" },
]

const SOLAS = [
  { sola: "Sola Scriptura",  desc: "Somente a Escritura" },
  { sola: "Sola Fide",       desc: "Somente a Fé" },
  { sola: "Sola Gratia",     desc: "Somente a Graça" },
  { sola: "Solus Christus",  desc: "Somente Cristo" },
  { sola: "Soli Deo Gloria", desc: "Somente a Glória de Deus" },
]

const CREDO_APOSTOLICO = [
  "Creio em Deus Pai todo-poderoso, criador do céu e da terra.",
  "E em Jesus Cristo, seu único Filho, nosso Senhor;",
  "que foi concebido pelo Espírito Santo, nasceu da Virgem Maria,",
  "padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado;",
  "desceu ao hades; ao terceiro dia ressurgiu dos mortos;",
  "subiu ao céu, está sentado à destra de Deus Pai todo-poderoso;",
  "donde há de vir a julgar os vivos e os mortos.",
  "Creio no Espírito Santo, na santa Igreja universal,",
  "na comunhão dos santos, no perdão dos pecados,",
  "na ressurreição do corpo, na vida eterna.",
  "Amém.",
]

const CREDO_NICENO = [
  "Creio em um só Deus, Pai todo-poderoso, criador do céu e da terra, de todas as coisas visíveis e invisíveis.",
  "E em um só Senhor Jesus Cristo, Filho unigênito de Deus, nascido do Pai antes de todos os séculos;",
  "Deus de Deus, Luz de Luz, Deus verdadeiro de Deus verdadeiro; gerado, não criado, consubstancial ao Pai.",
  "Por ele todas as coisas foram feitas.",
  "Por nós, homens, e para nossa salvação desceu dos céus,",
  "e se encarnou pelo Espírito Santo no seio da Virgem Maria e se fez homem.",
  "Também por nós foi crucificado sob Pôncio Pilatos; padeceu e foi sepultado.",
  "Ressuscitou ao terceiro dia, conforme as Escrituras.",
  "Subiu ao céu e está sentado à destra do Pai.",
  "E de novo há de vir em glória para julgar os vivos e os mortos; e o seu reino não terá fim.",
  "E no Espírito Santo, Senhor que dá a vida, que procede do Pai,",
  "que com o Pai e o Filho é adorado e glorificado, e que falou pelos profetas.",
  "Na Igreja una, santa, universal e apostólica.",
  "Professamos um só batismo para a remissão dos pecados.",
  "Esperamos a ressurreição dos mortos e a vida do século vindouro.",
  "Amém.",
]


const SECTIONS = [
  { id: "credos",      label: "Credos" },
  { id: "tulip",       label: "TULIP" },
  { id: "solas",       label: "Cinco solas" },
  { id: "westminster", label: "Confissão" },
  { id: "catecismo",   label: "Catecismo" },
  { id: "citacoes",    label: "Citações" },
]

function Creed({ title, origin, lines }: { title: string; origin: string; lines: string[] }) {
  return (
    <article className="sheet">
      <h3 className="section-title">{title}</h3>
      <p className="meta mt-1.5">{origin}</p>
      <div className="mt-6 space-y-2.5 text-[17px] leading-[1.55]">
        {lines.map(line => <p key={line}>{line}</p>)}
      </div>
    </article>
  )
}

export default function BibliotecaPage() {
  return (
    <div className="page">
      <div>
        <PageHeader of="/biblioteca" title="Biblioteca" description="O que a igreja confessou, para ler ao lado da Bíblia." />
        <nav aria-label="Nesta página" className="mt-7 flex flex-wrap gap-2">
          {SECTIONS.map(x => <a key={x.id} href={`#${x.id}`} className="chip">{x.label}</a>)}
        </nav>
      </div>

      <section id="credos" aria-label="Credos" className="grid scroll-mt-6 items-start gap-3.5 lg:grid-cols-2">
        <Creed title="Credo Apostólico" origin="A partir do século II" lines={CREDO_APOSTOLICO} />
        <Creed title="Credo Niceno-Constantinopolitano" origin="Concílio de Constantinopla, 381" lines={CREDO_NICENO} />
      </section>

      <section id="tulip" className="scroll-mt-6">
        <Reel title="TULIP">
          {TULIP.map(point => (
            <li key={point.letter} className="tile">
              <p className="text-[7rem] font-semibold leading-[0.86] tracking-[-0.06em]" aria-hidden>{point.letter}</p>
              <h3 className="tile-title mt-5">{point.title}</h3>
              <p className="meta mt-1" lang="en">{point.english}</p>
              <p className="mt-3 text-soft">{point.desc}</p>
              <p className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-5">
                {point.refs.map(ref => <Link key={ref} href={bibleHref(ref) ?? "/biblia"} className="link">{ref}</Link>)}
              </p>
            </li>
          ))}
        </Reel>
      </section>

      <section id="solas" className="scroll-mt-6">
        <h2 className="sr-only">As cinco solas</h2>
        <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {SOLAS.map(x => (
            <div key={x.sola}>
              <dt className="section-title" lang="la">{x.sola}</dt>
              <dd className="mt-1.5 text-[17px] text-soft">{x.desc}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="westminster" className="scroll-mt-6">
        <h2 className="section-title">Confissão de Westminster</h2>
        <p className="page-desc mb-5">Um resumo de capítulos escolhidos do texto de 1646.</p>
        <dl className="tiles">
          {WESTMINSTER.map(ch => (
            <div key={ch.cap} className="tile">
              <dt className="tile-title">{ch.title}</dt>
              <dd className="mt-2.5 text-soft">{ch.summary}</dd>
              <dd className="meta mt-auto pt-4">Capítulo {ch.cap}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="catecismo" className="scroll-mt-6">
        <h2 className="section-title">Breve Catecismo de Westminster</h2>
        <p className="page-desc mb-5">
          {WSC.length} perguntas. Responda de cabeça e abra para conferir, ou <Link href="/memorizar" className="link text-[1em] text-strong">treine com cartões</Link>.
        </p>
        <div className="gap-2.5 lg:columns-2">
          {WSC.map(qa => (
            <details key={qa.n} className="glass mb-2.5 break-inside-avoid rounded-[26px]! p-0!">
              <summary className="flex gap-4 rounded-[26px] px-6 py-4 text-[17px] font-medium leading-snug">
                <span className="w-7 shrink-0 tabular-nums text-soft">{qa.n}</span>{qa.q}
              </summary>
              <p className="pb-5 pl-[4.25rem] pr-6 text-[17px] leading-relaxed">{qa.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section id="citacoes" className="scroll-mt-6">
        <Reel title="Citações">
          {QUOTES.map(q => (
            <li key={q.text} className="tile min-h-64">
              <blockquote className="scripture">{q.text}</blockquote>
              <p className="mt-auto pt-6 font-semibold">{q.author}</p>
              <p className="meta">{q.source}</p>
            </li>
          ))}
        </Reel>
      </section>
    </div>
  )
}

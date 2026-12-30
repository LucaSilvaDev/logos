import Link from "next/link"
import { PageHeader } from "@/components/layout/PageHeader"
import { Reel } from "@/components/Reel"
import { auth } from "@/lib/auth"
import { bibleHref } from "@/lib/bible-ref"
import { hourInBrazil, shortDayYear } from "@/lib/dates"
import { db } from "@/lib/db"
import { PrayerCard } from "./PrayerCard"

const APOSTOLIC_PRAYERS = [
  {
    ref: "João 17:1,5",
    author: "Jesus, na oração sacerdotal",
    text: "Pai, a hora é chegada; glorifica o teu Filho, para que o teu Filho te glorifique a ti... E agora glorifica-me tu, ó Pai, junto de ti mesmo, com aquela glória que eu tinha junto de ti antes que o mundo existisse.",
  },
  {
    ref: "Efésios 3:16–19",
    author: "Paulo, pela igreja em Éfeso",
    text: "Que vos conceda, segundo as riquezas da sua glória, que sejais corroborados com poder pelo seu Espírito no homem interior; que Cristo habite pela fé em vossos corações... para que sejais cheios de toda a plenitude de Deus.",
  },
  {
    ref: "Filipenses 1:9–11",
    author: "Paulo, pelos filipenses",
    text: "E peço isto em oração: que o vosso amor aumente mais e mais em pleno conhecimento e em toda percepção, para que aproveis as coisas excelentes e sejais puros e inculpáveis para o dia de Cristo.",
  },
  {
    ref: "Colossenses 1:9–11",
    author: "Paulo, pelos colossenses",
    text: "Não cessamos de orar por vós e de pedir que sejais cheios do pleno conhecimento da sua vontade, em toda sabedoria e entendimento espiritual, para que andeis de modo digno do Senhor, em tudo agradando-lhe.",
  },
  {
    ref: "Efésios 1:17–19",
    author: "Paulo, pedindo sabedoria para a igreja",
    text: "Que o Deus de nosso Senhor Jesus Cristo, o Pai da glória, vos dê espírito de sabedoria e de revelação no pleno conhecimento dele, iluminados os olhos do vosso coração, para saberdes qual é a esperança do seu chamamento.",
  },
  {
    ref: "Neemias 1:5–6",
    author: "Neemias, pelo povo",
    text: "Ah! Senhor Deus dos céus, o grande e temível Deus, que guarda a aliança e a misericórdia para com os que o amam e guardam os seus mandamentos... Confesso os pecados dos filhos de Israel que contra ti cometemos.",
  },
  {
    ref: "Habacuque 3:2",
    author: "Habacuque, por avivamento",
    text: "Senhor, ouvi o teu renome, e me atemorizei. Ó Senhor, reaviva a tua obra no meio dos anos; no meio dos anos faze-a conhecida; na tua ira lembra-te da misericórdia.",
  },
]

const REFORMED_PRAYERS = [
  { author: "João Calvino", text: "Senhor, ilumina nossa mente pelo Espírito Santo, para que entendamos Tua Santa Palavra, e que o que ouvimos seja transformado em obediência na nossa vida.", source: "Oração diária" },
  { author: "João Knox", text: "Dá-me a Escócia, ou morrerei. Senhor, levanta o estandarte da Tua Palavra e que os Teus eleitos não temam.", source: "Súplica por avivamento" },
  { author: "Matthew Henry", text: "Que possamos ir ao Senhor em oração como crianças vão ao pai: com confiança, com amor, com franqueza, com total dependência.", source: "Commentaries" },
  { author: "Thomas Watson", text: "Senhor, que minha oração seja como incenso diante de Ti, que suba ao céu perfumada pela intercessão de Cristo, meu Sumo Sacerdote.", source: "The Lord's Prayer" },
  { author: "Spurgeon", text: "Grandíssimo Deus, que nossa oração não seja uma liturgia vazia, mas o clamor genuíno de almas que necessitam de Ti em tudo.", source: "Morning and Evening" },
  { author: "Jonathan Edwards", text: "Deus de toda graça, que o mesmo poder que ressuscitou Cristo dos mortos opere em nossos corações para que desejemos somente a Tua glória.", source: "Personal Narrative" },
  { author: "John Owen", text: "Ó Senhor, que eu possa conhecer-Te como Tu me conheces. Que minha alma descanse somente em Ti, o único Deus verdadeiro e eterno.", source: "Comunhão com Deus" },
  { author: "Samuel Rutherford", text: "Senhor Jesus, Tu és o porto seguro da minha alma. Que eu ancore toda esperança em Ti e não nas ondas incertas deste mundo.", source: "Cartas de Samuel Rutherford" },
  { author: "Martinho Lutero", text: "Senhor Deus, Tu és minha força e minha rocha. Que eu pregue Tua Palavra com coragem, mesmo que os portões do inferno se levantem contra ela.", source: "Oração de Worms, 1521" },
  { author: "George Whitefield", text: "Ó Deus, faz que eu seja usado para a extensão do Teu reino. Não me poupes, usa-me completamente para a Tua glória.", source: "Diário pessoal" },
  { author: "João Calvino", text: "Senhor, oferecemos nossos corações a Ti prontamente e sinceramente. Que toda nossa vida seja um sacrifício vivo ao Teu louvor.", source: "Lema pessoal" },
  { author: "R.C. Sproul", text: "Santo, Santo, Santo és Tu, Senhor. Que a visão da Tua santidade nos esmague e nos levante ao mesmo tempo.", source: "A Santidade de Deus" },
]

export default async function OracoesPage() {
  const session = await auth()
  const userId = session!.user!.id!

  const [open, answered, answeredTotal] = await Promise.all([
    db.prayer.findMany({ where: { userId, answered: false }, orderBy: { createdAt: "desc" } }),
    db.prayer.findMany({ where: { userId, answered: true }, orderBy: { answeredAt: "desc" }, take: 30 }),
    db.prayer.count({ where: { userId, answered: true } }),
  ])
  const ofTheHour = REFORMED_PRAYERS[hourInBrazil() % REFORMED_PRAYERS.length]

  return (
    <div className="page">
      <PageHeader
        of="/oracoes" title="Orações"
        description="Só você vê os seus pedidos."
        action={<Link href="/oracoes/nova" className="btn btn-main btn-big">Nova oração</Link>}
      />

      <section aria-label="Meus pedidos">
        {open.length === 0 ? (
          <p className="page-desc">Nenhum pedido em aberto. Escreva o primeiro e volte aqui para contar como Deus respondeu.</p>
        ) : (
          <div className="tiles">{open.map(p => <PrayerCard key={p.id} prayer={p} />)}</div>
        )}
      </section>

      {answered.length > 0 && (
        <section>
          <h2 className="section-title mb-4">Deus respondeu</h2>
          <div className="rows md:grid-cols-2">
            {answered.map(p => (
              <p key={p.id} className="row">
                <span className="row-title min-w-0">{p.title}</span>
                {p.answeredAt && <span className="meta shrink-0">{shortDayYear(p.answeredAt)}</span>}
              </p>
            ))}
          </div>
          {answeredTotal > answered.length && <p className="meta mt-3">Os {answered.length} mais recentes de {answeredTotal}.</p>}
        </section>
      )}

      <figure className="max-w-4xl py-6">
        <blockquote className="section-title text-pretty">{ofTheHour.text}</blockquote>
        <figcaption className="page-desc">{ofTheHour.author}, {ofTheHour.source}</figcaption>
      </figure>

      <Reel title="Orar com a Escritura">
        {APOSTOLIC_PRAYERS.map(q => (
          <li key={q.ref} className="tile">
            <blockquote className="scripture text-[1.13rem]">{q.text}</blockquote>
            <p className="meta mt-auto pt-5">{q.author}</p>
            <Link href={bibleHref(q.ref) ?? "/biblia"} className="link mt-1 self-start">{q.ref}</Link>
          </li>
        ))}
      </Reel>

      <Reel title="Orar com quem veio antes">
        {REFORMED_PRAYERS.filter(q => q !== ofTheHour).map(q => (
          <li key={q.text} className="tile">
            <blockquote className="scripture text-[1.13rem]">{q.text}</blockquote>
            <p className="mt-auto pt-5 font-semibold">{q.author}</p>
            <p className="meta">{q.source}</p>
          </li>
        ))}
      </Reel>
    </div>
  )
}

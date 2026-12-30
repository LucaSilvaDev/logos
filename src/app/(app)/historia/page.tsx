import Link from "next/link"
import { PageHeader } from "@/components/layout/PageHeader"
import { Reel } from "@/components/Reel"
import { bibleHref } from "@/lib/bible-ref"

const TIMELINE = [
  { year: 33,   century: 1,  title: "Pentecostes e o nascimento da igreja", desc: "Derramamento do Espírito Santo em Jerusalém. Pedro prega e 3.000 são convertidos. A Igreja nasce como cumprimento da promessa de Cristo.", figures: ["Pedro", "João", "Paulo"], bibleRef: "Atos 2" },
  { year: 64,   century: 1,  title: "Perseguição de Nero", desc: "Incêndio de Roma culpa os cristãos. Pedro crucificado de cabeça para baixo; Paulo decapitado. Início das grandes perseguições imperiais.", figures: ["Nero", "Pedro", "Paulo"] },
  { year: 95,   century: 1,  title: "Apocalipse de João em Patmos", desc: "João recebe a Revelação durante exílio na ilha de Patmos. Última das epístolas apostólicas. Encerramento do cânone do Novo Testamento.", figures: ["João Apóstolo"], bibleRef: "Apocalipse 1:9" },
  { year: 107,  century: 2,  title: "O martírio de Inácio de Antioquia", desc: "O bispo de Antioquia é devorado por leões em Roma. Suas sete cartas defendem a unidade da Igreja e a divindade de Cristo.", figures: ["Inácio de Antioquia"] },
  { year: 150,  century: 2,  title: "Justino Mártir e os apologistas", desc: "Primeira defesa intelectual do Cristianismo perante o Império Romano. Justino demonstra a racionalidade da fé e é posteriormente martirizado.", figures: ["Justino Mártir"] },
  { year: 202,  century: 3,  title: "Ireneu de Lyon e Tertuliano", desc: "Ireneu combate o gnosticismo com a 'regra de fé'. Tertuliano cunha o termo 'Trindade' e desenvolve a cristologia ocidental.", figures: ["Ireneu de Lyon", "Tertuliano"] },
  { year: 250,  century: 3,  title: "Perseguição de Décio", desc: "Primeiro édito imperial exigindo que todos os cidadãos fizessem sacrifícios aos deuses romanos. Muitos mártires. Cipriano de Cartago lidera a Igreja.", figures: ["Décio", "Cipriano de Cartago", "Orígenes"] },
  { year: 303,  century: 4,  title: "Grande Perseguição de Diocleciano", desc: "A perseguição mais brutal da história. Igrejas destruídas, Escrituras confiscadas e queimadas, bispos executados. Durou uma década.", figures: ["Diocleciano"] },
  { year: 313,  century: 4,  title: "Constantino e o Édito de Milão", desc: "Constantino e Licínio concedem liberdade religiosa ao Império. Fim das perseguições. Início da era constantiniana da Igreja.", figures: ["Constantino I"] },
  { year: 325,  century: 4,  title: "Concílio de Niceia", desc: "Condena o arianismo de Ário. Afirma a divindade plena de Cristo, homoousios (da mesma substância) com o Pai. Credo Niceno formulado.", figures: ["Atanásio", "Constantino I", "Ário"], bibleRef: "João 1:1" },
  { year: 381,  century: 4,  title: "Concílio de Constantinopla", desc: "Afirma a divindade plena do Espírito Santo. Expande o Credo Niceno para a forma final. Trindade ortodoxa estabelecida definitivamente.", figures: ["Gregório de Nazianzo", "Gregório de Nissa"] },
  { year: 397,  century: 4,  title: "O cânone do Novo Testamento em Cartago", desc: "Ratificação oficial dos 27 livros do Novo Testamento. Agostinho e Jerônimo contribuem decisivamente. A Vulgata latina é completada.", figures: ["Agostinho de Hipona", "Jerônimo"] },
  { year: 430,  century: 5,  title: "Agostinho de Hipona", desc: "Teologia da graça soberana contra o pelagianismo. A Cidade de Deus, Confissões, De Trinitate. Maior influência no pensamento reformado. Precursor direto da Reforma.", figures: ["Agostinho de Hipona", "Pelágio"] },
  { year: 451,  century: 5,  title: "Concílio de Calcedônia", desc: "Define as duas naturezas de Cristo: verdadeiro Deus e verdadeiro homem, em uma só pessoa, sem mistura, confusão, divisão ou separação.", figures: ["Papa Leão I"] },
  { year: 1054, century: 11, title: "Grande Cisma do Oriente", desc: "Divisão formal entre Igreja Católica Romana e Igreja Ortodoxa Oriental. Causas: autoridade papal, filioque e diferenças culturais acumuladas.", figures: ["Papa Leão IX", "Cerulário"] },
  { year: 1095, century: 11, title: "Primeira Cruzada", desc: "Papa Urbano II convoca a reconquista de Jerusalém. Mistura de fervor religioso, ambição política e violência. Conquista de Jerusalém em 1099.", figures: ["Papa Urbano II", "Godofredo de Bulhão"] },
  { id: "waldo", year: 1173, century: 12, title: "Pedro Valdo e os valdenses", desc: "Mercador de Lyon distribui seus bens e traduz a Bíblia para o vernáculo. Os Valdenses pregam pobreza evangélica e as Escrituras. Perseguidos como hereges, mas sobrevivem até a Reforma.", figures: ["Pedro Valdo"] },
  { year: 1382, century: 14, title: "John Wycliffe, a estrela da manhã", desc: "Traduz a Bíblia para o inglês pela primeira vez. Critica a transubstanciação, o celibato clerical e a autoridade papal. 'A Escritura é a única autoridade.'", figures: ["John Wycliffe"] },
  { year: 1415, century: 15, title: "Martírio de Jan Hus", desc: "Bispo boêmio queimado vivo no Concílio de Constança. Pregou Sola Scriptura, criticou indulgências e a corrupção papal, cem anos antes de Lutero. 'Podem matar o ganso, mas o cisne virá.'", figures: ["Jan Hus"] },
  { year: 1456, century: 15, title: "Bíblia de Gutenberg", desc: "Johannes Gutenberg imprime a primeira Bíblia com tipos móveis em Mainz. A tipografia revoluciona a propagação da Palavra e torna a Reforma possível.", figures: ["Johannes Gutenberg"] },
  { year: 1517, century: 16, title: "Lutero e as 95 teses", desc: "Martinho Lutero afixa as 95 Teses em Wittenberg, 31 de outubro. Contesta o comércio de indulgências. Início oficial da Reforma Protestante. A tipografia espalha o texto pela Europa em semanas.", figures: ["Martinho Lutero"] },
  { year: 1519, century: 16, title: "Zwínglio e a Reforma Suíça", desc: "Ulrico Zwínglio inicia a Reforma em Zurique pregando através dos Evangelhos versículo por versículo. Reforma a liturgia e rejeita imagens. Debate de Baden e Marburgo com Lutero.", figures: ["Ulrico Zwínglio"] },
  { year: 1521, century: 16, title: "Lutero diante da Dieta de Worms", desc: "Lutero comparece perante o Imperador Carlos V. Recusa-se a retratar-se: 'Aqui me firmo; não posso fazer de outro modo. Que Deus me ajude.' Excomungado; protegido por Frederico o Sábio.", figures: ["Martinho Lutero", "Carlos V"] },
  { year: 1522, century: 16, title: "Bíblia Alemã de Lutero", desc: "Lutero traduz o Novo Testamento para o alemão em onze semanas no castelo de Wartburg. Usa linguagem do povo. A tradução completa (1534) unifica o alemão moderno.", figures: ["Martinho Lutero", "Melanchthon"] },
  { year: 1525, century: 16, title: "Melanchthon e os Loci Communes", desc: "Filipe Melanchthon publica o primeiro manual sistemático de teologia luterana. Redige a Confissão de Augsburgo (1530), base do luteranismo. Colaborador fiel de Lutero por décadas.", figures: ["Filipe Melanchthon"] },
  { year: 1536, century: 16, title: "Calvino e as Institutas", desc: "João Calvino publica as Institutas em Basileia, aos 26 anos. Sistema teológico completo: soberania de Deus, eleição, TULIP, ecclesiologia reformada. Revisadas e expandidas até 1559.", figures: ["João Calvino"] },
  { year: 1536, century: 16, title: "Martírio de William Tyndale", desc: "Tyndale estrangulado e queimado perto de Bruxelas. Traduziu o NT e parte do AT para o inglês diretamente do grego e hebraico. Suas palavras formam 80% da versão KJV.", figures: ["William Tyndale"] },
  { year: 1555, century: 16, title: "Mártires de Oxford", desc: "Hugh Latimer e Nicholas Ridley queimados em Oxford pela rainha Maria Tudor (Bloody Mary). Latimer ao morrer: 'Tenhamos bom ânimo, Ridley; acenderemos hoje uma vela que não se apagará.' Cranmer queimado em 1556.", figures: ["Hugh Latimer", "Nicholas Ridley", "Thomas Cranmer"] },
  { year: 1560, century: 16, title: "João Knox e a Reforma Escocesa", desc: "João Knox lidera a Reforma na Escócia. Fundação do Presbiterianismo. Confissão Escocesa adotada pelo Parlamento. 'Dá-me a Escócia, ou morrerei.'", figures: ["João Knox"] },
  { year: 1563, century: 16, title: "Catecismo de Heidelberg", desc: "Catecismo reformado elaborado em Heidelberg sob Frederico III do Palatinado. Combina profundidade teológica com calor pastoral. Amplamente usado ainda hoje.", figures: ["Zacharias Ursinus", "Caspar Olevianus"] },
  { year: 1611, century: 17, title: "Bíblia do Rei Jaime (KJV)", desc: "Tradução para o inglês encomendada pelo Rei Jaime I, por 47 eruditos. Base da tradição literária inglesa. Amplamente influente por quatro séculos." },
  { year: 1618, century: 17, title: "O Sínodo de Dort e os cinco pontos", desc: "Sínodo convocado para responder ao Arminianismo dos Remonstrates. Afirma os Cinco Pontos do Calvinismo: Depravação Total, Eleição Incondicional, Expiação Particular, Graça Irresistível, Perseverança dos Santos.", figures: ["Franciscus Gomarus", "Johan van Oldenbarnevelt"] },
  { year: 1643, century: 17, title: "Assembleia de Westminster", desc: "121 ministros e 30 parlamentares reunidos em Westminster durante 5 anos e meio. Produzem a Confissão de Westminster, o Catecismo Maior e o Breve. Documentos definidores do Presbiterianismo.", figures: ["Samuel Rutherford", "George Gillespie", "Thomas Goodwin"] },
  { year: 1689, century: 17, title: "Confissão Batista de Fé", desc: "Segunda Confissão de Londres, batistas reformados adotam uma confissão próxima à de Westminster, afirmando o batismo de crentes e a soberania de Deus." },
  { year: 1730, century: 18, title: "Jonathan Edwards e o Grande Despertar", desc: "Avivamento nas colônias americanas. Edwards prega 'Pecadores nas Mãos de um Deus Irado' em Enfield (1741). Whitefield atravessa o Atlântico 13 vezes pregando para multidões ao ar livre.", figures: ["Jonathan Edwards", "George Whitefield"] },
  { year: 1792, century: 18, title: "William Carey e as missões modernas", desc: "Sapateiro batista parte para a Índia. Traduz a Bíblia para dezenas de idiomas. 'Espera grandes coisas de Deus; empreende grandes coisas para Deus.'", figures: ["William Carey"] },
  { year: 1859, century: 19, title: "Spurgeon e o Avivamento Vitoriano", desc: "Charles Spurgeon prega para 23.000 em Crystal Palace. O Avivamento de 1857–59 varre EUA e Grã-Bretanha. Dwight L. Moody evangeliza as cidades americanas.", figures: ["Charles Spurgeon", "Dwight L. Moody"] },
  { year: 1900, century: 20, title: "Liberalismo e fundamentalismo", desc: "Crítica histórica ameaça a inerrância bíblica. Machen funda a Igreja Presbiteriana Ortodoxa (1936). B.B. Warfield e Kuyper defendem a ortodoxia reformada.", figures: ["J. Gresham Machen", "Abraham Kuyper", "B.B. Warfield"] },
  { year: 2000, century: 21, title: "O renascimento reformado", desc: "Nova geração redescobre a teologia reformada. Piper, MacArthur, Sproul e Keller alcançam milhões. A Igreja cresce vigorosamente na África, Ásia e América Latina.", figures: ["John Piper", "R.C. Sproul", "Tim Keller", "John MacArthur"] },
]

const CENTURIES = [...new Set(TIMELINE.map(e => e.century))].sort((a, b) => a - b)
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"]

export default function HistoriaPage() {
  return (
    <div className="page">
      <PageHeader of="/historia" title="História da igreja" description={`De Pentecostes até hoje, em ${TIMELINE.length} acontecimentos. Arraste para andar no tempo.`} />

      <Reel label="Linha do tempo da igreja" lead={
        <nav aria-label="Ir para um século" className="flex flex-wrap items-center gap-1.5">
          <span className="mr-2 text-[17px] font-semibold" aria-hidden>Século</span>
          {CENTURIES.map(c => <a key={c} href={`#seculo-${c}`} aria-label={`Século ${ROMAN[c]}`} className="chip min-w-11 px-3!">{ROMAN[c]}</a>)}
        </nav>
      }>
          {TIMELINE.map((event, at) => (
            <li key={event.title} id={TIMELINE[at - 1]?.century === event.century ? undefined : `seculo-${event.century}`} className="tile min-h-104 scroll-mt-64">
              <p className="text-[4.6rem] font-semibold leading-none tracking-[-0.055em] tabular-nums">{event.year}</p>
              <h2 className="tile-title mt-5">{event.title}</h2>
              <p className="mt-2.5 text-soft">{event.desc}</p>
              <div className="mt-auto pt-5">
                {event.figures && <p className="meta">{event.figures.join(", ")}</p>}
                {event.bibleRef && <Link href={bibleHref(event.bibleRef) ?? "/biblia"} className="link">{event.bibleRef}</Link>}
              </div>
            </li>
          ))}
      </Reel>
    </div>
  )
}

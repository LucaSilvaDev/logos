import { describe, it, expect } from "vitest"
import fs from "fs"
import path from "path"
import { parseBibliaOnlineHtml, parseYVHtml, sanitizeVerses, tidyText } from "./bible-parsers"

// Fixture: HTML real de https://www.bibliaonline.com.br/nvi/gn/1 (salvo em
// __fixtures__/bibliaonline-gn1.html). Serve como teste de regressão contra
// o parser produzido para o markup real do site — o parser já quebrou em
// produção várias vezes quando o site mudou a estrutura (ver git log), e um
// fixture congelado pega isso antes do deploy, quando o site mudar de novo.
const gn1Html = fs.readFileSync(
  path.join(__dirname, "__fixtures__/bibliaonline-gn1.html"),
  "utf-8",
)

describe("parseBibliaOnlineHtml — fixture real (Gênesis 1, NVI)", () => {
  const verses = parseBibliaOnlineHtml(gn1Html)

  it("extracts exactly the 31 verses of Genesis 1", () => {
    expect(verses).toHaveLength(31)
    expect(verses.map(v => v.number)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1))
  })

  it("does not leak the bare verse-number label into the verse text", () => {
    for (const v of verses) expect(v.text).not.toMatch(/^\d+\s/)
  })

  it("bounds the last verse to the chapter content — regression for the last-verse-swallows-the-page bug", () => {
    // Antes da correção, o versículo 31 (o último marcador data-v da página)
    // não tinha um próximo marcador para delimitar seu fim, e o parser
    // engolia o resto do HTML (nav, scripts, anúncios) até o fim do documento.
    const last = verses[verses.length - 1]
    expect(last.text.length).toBeLessThan(500)
    expect(last.text).not.toContain("<script")
    expect(last.text).not.toContain("window.")
    expect(last.text).not.toContain("Termos de uso")
  })

  it("produces clean, readable text for a verse with no footnotes", () => {
    expect(verses[0].text).toContain("No princípio")
    expect(verses[0].text).toContain("Deus criou os céus e a terra")
  })
})

describe("parseBibliaOnlineHtml — synthetic edge cases", () => {
  it("returns [] when there are no data-v markers (site markup changed)", () => {
    expect(parseBibliaOnlineHtml("<p>sem marcadores aqui</p>")).toEqual([])
  })

  it("drops section headings and popover notes that reuse data-v (A21)", () => {
    const html = `<article data-fragments>
      <h2 data-v=".1.">Paulo visita a Macedônia</h2>
      <p data-v=".1."><span data-v=".1.">Cessado o tumulto, Paulo partiu.</span>
      <span popover="auto" role="note" data-note-body><span data-v=".1.">Capítulo 20 1Co 16.5</span></span></p>
    </article>`
    expect(parseBibliaOnlineHtml(html)).toEqual([
      { number: 1, text: "Cessado o tumulto, Paulo partiu." },
    ])
  })

  it("strips footnote buttons (data-note)", () => {
    const html = `<span data-v=".1.">Texto do versículo</span><button data-note="x">[a]</button><span data-v=".2.">Segundo.</span>`
    const verses = parseBibliaOnlineHtml(html)
    expect(verses[0]).toEqual({ number: 1, text: "Texto do versículo" })
  })

  it("strips HTML comments", () => {
    const html = `<span data-v=".1.">Texto<!-- comentário interno --> completo.</span>`
    const verses = parseBibliaOnlineHtml(html)
    expect(verses).toEqual([{ number: 1, text: "Texto completo." }])
  })

  it("decodes HTML entities", () => {
    const html = `<span data-v=".1.">Ele disse: &quot;Bom&quot; &amp; &#39;justo&#39;.</span>`
    const verses = parseBibliaOnlineHtml(html)
    expect(verses).toEqual([{ number: 1, text: `Ele disse: “Bom” & 'justo'.` }])
  })

  it("strips trailing copyright notices", () => {
    const html = `<span data-v=".1.">Texto do versículo. Copyright© 2017 Sociedade Bíblica</span>`
    const verses = parseBibliaOnlineHtml(html)
    expect(verses).toEqual([{ number: 1, text: "Texto do versículo." }])
  })

  it("cuts SBB footer and leaked BibliaOnline JS off the last verse", () => {
    const html =
      `<article data-fragments><span data-v=".38.">E eles o acompanharam até o navio. Nova Almeida Atualizada© Copyright©2017 Sociedade Bíblica do Brasil. localStorage.getItem('bbox.verse-display') Atos 21</span></article>` +
      `<script>localStorage.getItem('bbox.verse-display')</script>`
    const verses = parseBibliaOnlineHtml(html)
    expect(verses).toEqual([{ number: 38, text: "E eles o acompanharam até o navio." }])
  })

  it("does not let in-article footer, ads and chapter chrome swallow verse 38 (NAA regression)", () => {
    const html = `<article data-fragments>
      <span data-v=".38.">E eles o acompanharam até o navio.</span>
      Nova Almeida Atualizada© Copyright © 2017 Sociedade Bíblica do Brasil. Todos os direitos reservados.
      localStorage.getItem('bbox.verse-display')
      (function(){const payload = {"id":"das-sidebar"}; window.__initAdSpot(payload)})();
      Tradução NAA Composição Publicidade Bíblia Online
    </article>`
    const verses = parseBibliaOnlineHtml(html)
    expect(verses).toEqual([{ number: 38, text: "E eles o acompanharam até o navio." }])
  })

  it("groups multiple data-v markers for the same verse number (continuations)", () => {
    const html =
      `<span data-v=".5.">Primeira parte do versículo cinco,</span>` +
      `<span data-v=".5.">continuação do mesmo versículo.</span>`
    const verses = parseBibliaOnlineHtml(html)
    expect(verses).toEqual([
      { number: 5, text: "Primeira parte do versículo cinco, continuação do mesmo versículo." },
    ])
  })

  it("drops a bare verse-number label segment (e.g. a decorative span whose only content is the number)", () => {
    const html = `<span data-v=".1.">1</span><span data-v=".1.">Texto real do versículo.</span>`
    const verses = parseBibliaOnlineHtml(html)
    expect(verses).toEqual([{ number: 1, text: "Texto real do versículo." }])
  })

  it("sorts verses by number regardless of source order", () => {
    const html =
      `<span data-v=".3.">Terceiro.</span>` +
      `<span data-v=".1.">Primeiro.</span>` +
      `<span data-v=".2.">Segundo.</span>`
    expect(parseBibliaOnlineHtml(html).map(v => v.number)).toEqual([1, 2, 3])
  })
})

describe("parseYVHtml", () => {
  it("extracts verses from YouVersion marker format", () => {
    const html =
      `<span class="yv-v" v="1"></span><span class="yv-vlbl">1</span>No princípio, Deus criou os céus e a terra.` +
      `<span class="yv-v" v="2"></span><span class="yv-vlbl">2</span>A terra era sem forma e vazia.`
    const verses = parseYVHtml(html)
    expect(verses).toEqual([
      { number: 1, text: "No princípio, Deus criou os céus e a terra." },
      { number: 2, text: "A terra era sem forma e vazia." },
    ])
  })

  it("returns [] for empty content", () => {
    expect(parseYVHtml("")).toEqual([])
  })

  it("strips inline tags inside verse text", () => {
    const html = `<span class="yv-v" v="1"></span><span class="yv-vlbl">1</span>Texto com <i>ênfase</i> no meio.`
    const verses = parseYVHtml(html)
    expect(verses).toEqual([{ number: 1, text: "Texto com ênfase no meio." }])
  })
})

describe("sanitizeVerses", () => {
  it("strips a cached last-verse blob that already includes SBB chrome", () => {
    expect(sanitizeVerses([{
      number: 38,
      text: "E eles o acompanharam até o navio. Nova Almeida Atualizada© Copyright © 2017 Sociedade Bíblica do Brasil. localStorage.getItem('bbox.verse-display') window.__initAdSpot({})",
    }])).toEqual([{ number: 38, text: "E eles o acompanharam até o navio." }])
  })
})

describe("tidyText", () => {
  it("remove espaço antes de pontuação e em volta de aspas", () => {
    expect(tidyText('Deus chamou à luz " dia " , e às trevas chamou " noite " .'))
      .toBe("Deus chamou à luz “dia”, e às trevas chamou “noite”.")
  })
  it("ajusta travessão e dois-pontos", () => {
    expect(tidyText("Deus disse : — Haja luz . E houve luz ."))
      .toBe("Deus disse: — Haja luz. E houve luz.")
  })
  it("não abre aspas onde a fala do versículo anterior termina", () => {
    expect(tidyText('e louvem seu Pai, que está no céu. "'))
      .toBe("e louvem seu Pai, que está no céu.”")
    expect(tidyText('destruição de minha família? ".'))
      .toBe("destruição de minha família?”.")
    expect(tidyText('e enchei a terra " . E disse : " Haja luz " .'))
      .toBe("e enchei a terra”. E disse: “Haja luz”.")
  })
  it("mantém aberta a fala que continua no próximo versículo", () => {
    expect(tidyText('Então Jesus disse : " Em verdade lhes digo'))
      .toBe("Então Jesus disse: “Em verdade lhes digo")
    expect(tidyText('" Felizes os pobres em espírito')).toBe("“Felizes os pobres em espírito")
  })
  it("troca o hífen inseparável por um hífen comum", () => {
    expect(tidyText("Passaram\u2011se a tarde e a manhã")).toBe("Passaram-se a tarde e a manhã")
  })
  it("troca hífen duplo por travessão", () => {
    expect(tidyText("-- E assim como Moisés")).toBe("— E assim como Moisés")
  })
  it("é idempotente", () => {
    const once = tidyText('Ele disse : " Vem , segue-me ! " .')
    expect(tidyText(once)).toBe(once)
  })
  it("limpa o fixture real de Gênesis 1", () => {
    const verses = parseBibliaOnlineHtml(gn1Html)
    expect(verses[0].text).toBe("No princípio, Deus criou os céus e a terra.")
    for (const v of verses) expect(v.text).not.toMatch(/\s[,.;:!?]/)
  })
})

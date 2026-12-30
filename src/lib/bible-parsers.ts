// Parsers puros para conteúdo bíblico externo. Extraídos da rota /api/biblia
// para poderem ser testados sem carregar Prisma/NextAuth.

export type Verse = { number: number; text: string }

const LEAK =
  /Copyright|Sociedade B[ií]blica|Nova Almeida Atualizada|Nova Vers[aã]o (?:Internacional|Transformadora)|Texto b[ií]blico utilizado|www\.sbb\.org|localStorage|verse-display|querySelector|b-box|bbox\.|Aplicar a prefer|function\s*\(|document\.|window\.|__initAdSpot|initAdSpot|prerender|Tradução NAA|B[ií]blia Online|Composição Publicidade|eagerness|Todos os direitos|Direitos reservados|Junte-se [aà] corrente/i

export function isContaminatedVerse(text: string) {
  if (!text) return true
  if (text.length > 900) return true
  return LEAK.test(text)
}

export function stripLeak(text: string) {
  const cut = text.search(LEAK)
  return (cut === -1 ? text : text.slice(0, cut)).replace(/\s+/g, " ").trim()
}

// O site renderiza uma <span> por palavra, então o texto chega com espaço
// antes de pontuação e em volta de aspas ("dia" , "noite" .). Idempotente.
//
// Uma fala pode atravessar versículos, então a primeira aspa de um versículo
// pode estar FECHANDO a fala do anterior ("...no céu." em Mateus 5.12 na NVT).
export function tidyText(text: string) {
  const quotes = text.match(/"/g)?.length ?? 0
  let open = !(quotes % 2 === 1 && startsInsideQuote(text))
  return text
    // Hífen inseparável (U+2011) falta em várias fontes e sai com outro desenho.
    .replace(/\u2011/g, "-")
    .replace(/\s*"\s*/g, () => {
      const q = open ? " “" : "” "
      open = !open
      return q
    })
    .replace(/\s*--+\s*/g, " — ")
    .replace(/\s+([,.;:!?)\]…])/g, "$1")
    .replace(/([(\[])\s+/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
}

function startsInsideQuote(text: string) {
  const at = text.indexOf('"')
  const before = text.slice(0, at).trimEnd()
  const after = text.slice(at + 1).trimStart()
  if (after === "" || /^[,.;:!?)\]…]/.test(after)) return before !== ""
  return /[.!?…]$/.test(before)
}

export function sanitizeVerses(verses: Verse[]): Verse[] {
  return verses
    .map(v => ({ ...v, text: tidyText(stripLeak(v.text)) }))
    .filter(v => v.text.length > 0 && !isContaminatedVerse(v.text))
}

function stripNotePopovers(html: string) {
  const openRe = /<(span|div)([^>]*)>/gi
  let out = ""
  let i = 0
  while (i < html.length) {
    openRe.lastIndex = i
    const m = openRe.exec(html)
    if (!m) {
      out += html.slice(i)
      break
    }
    out += html.slice(i, m.index)
    const tag = m[1]
    const note = /popover|data-note-body|role="note"/.test(m[2])
    if (!note) {
      out += m[0]
      i = m.index + m[0].length
      continue
    }
    let depth = 1
    let j = m.index + m[0].length
    const open = new RegExp(`<${tag}\\b[^>]*>`, "gi")
    const close = new RegExp(`</${tag}>`, "gi")
    while (depth > 0 && j < html.length) {
      open.lastIndex = j
      close.lastIndex = j
      const om = open.exec(html)
      const cm = close.exec(html)
      if (!cm) {
        j = html.length
        break
      }
      if (om && om.index < cm.index) {
        depth += 1
        j = om.index + om[0].length
      } else {
        depth -= 1
        j = cm.index + cm[0].length
      }
    }
    i = j
  }
  return out
}

// Parses YouVersion HTML: <span class="yv-v" v="N"></span><span class="yv-vlbl">N</span>TEXT
export function parseYVHtml(html: string): Verse[] {
  const verses: Verse[] = []
  const marker = /<span class="yv-v" v="(\d+)"><\/span><span class="yv-vlbl">\d+<\/span>/g
  const parts = html.split(marker)
  for (let i = 1; i < parts.length; i += 2) {
    const num = parseInt(parts[i])
    const raw = parts[i + 1] ?? ""
    const text = raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
    if (num > 0 && text.length > 0) verses.push({ number: num, text })
  }
  return verses
}

// Parses BibliaOnline HTML (www.bibliaonline.com.br).
// Estrutura: data-vb="" data-v=".N." marca início de versículo.
export function parseBibliaOnlineHtml(html: string): Verse[] {
  html = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/gi, "")
  html = stripNotePopovers(html)
  // O conteúdo do capítulo fica dentro de <article data-fragments>...</article>.
  // Sem isso, o último marcador data-v da página não tem um próximo marcador
  // que delimite seu fim, e o "versículo" final engole o resto do HTML
  // (navegação, scripts, anúncios) até o fim do documento.
  const articleStart = html.indexOf("<article data-fragments")
  const articleEnd   = articleStart === -1 ? -1 : html.indexOf("</article>", articleStart)
  let content = articleStart === -1 || articleEnd === -1 ? html : html.slice(articleStart, articleEnd)
  const footerInArticle = content.search(
    /__initAdSpot|initAdSpot|bbox\.verse-display|Aplicar a prefer|data-chapter-nav/i,
  )
  if (footerInArticle > 0) content = content.slice(0, footerInArticle)

  const verseRe = /data-v="\.(\d+)\."/g
  const starts: { num: number; idx: number }[] = []
  let m: RegExpExecArray | null
  verseRe.lastIndex = 0
  while ((m = verseRe.exec(content)) !== null) {
    starts.push({ num: parseInt(m[1]), idx: m.index })
  }
  if (starts.length === 0) return []

  const verseMap = new Map<number, string[]>()

  for (let i = 0; i < starts.length; i++) {
    const segStart = starts[i].idx
    const segEnd   = i + 1 < starts.length ? starts[i + 1].idx : content.length
    let   segment  = content.slice(segStart, segEnd)

    segment = segment.replace(/^[^>]*>/, "")
    segment = segment.replace(/<button[^>]*data-note[^>]*>[\s\S]*?<\/button>/gi, "")
    segment = segment.replace(/<span[^>]*data-vn[^>]*>[\s\S]*?<\/span>/gi, "")
    segment = segment.replace(/<!--[\s\S]*?-->/g, "")
    segment = segment.replace(/<[^>]+>/g, " ")
    segment = segment.replace(/<[^>]*$/, "")
    segment = segment.replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    const text = stripLeak(segment.replace(/\s+/g, " ").trim())

    const num = starts[i].num
    // O primeiro marcador de cada versículo costuma ser um rótulo visual cujo
    // único conteúdo é o próprio número (ex.: "1") — não é texto do versículo.
    if (num > 0 && text.length > 0 && text !== String(num)) {
      if (!verseMap.has(num)) verseMap.set(num, [])
      verseMap.get(num)!.push(text)
    }
  }

  return sanitizeVerses(
    Array.from(verseMap.entries())
      .sort(([a], [b]) => a - b)
      .map(([number, parts]) => ({ number, text: parts.join(" ") })),
  )
}

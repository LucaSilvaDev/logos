/** Passa o HTML do editor para os blocos que o PDF desenha. Texto sem marcação vira um parágrafo por linha. */

export interface PdfSegment { text: string; bold?: boolean; italic?: boolean; code?: boolean }

export type PdfNode =
  | { type: "heading"; level: 2 | 3; segments: PdfSegment[] }
  | { type: "paragraph" | "blockquote"; segments: PdfSegment[] }
  | { type: "listitem"; marker: string; segments: PdfSegment[] }
  | { type: "divider" }

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " }
const decode = (text: string) =>
  text.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hex, name) =>
    dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : ENTITIES[name] ?? all)

/** Junta espaços repetidos sem comer o que separa um trecho em negrito do vizinho. */
function tidy(segments: PdfSegment[]) {
  const out: PdfSegment[] = []
  for (const seg of segments) {
    const before = out.at(-1)?.text ?? "\n"
    const text = seg.text.replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n")
    const kept = /\s$/.test(before) ? text.replace(/^ /, "") : text
    if (kept) out.push({ ...seg, text: kept })
  }
  const last = out.at(-1)
  if (last) last.text = last.text.trimEnd()
  return out.filter(s => s.text)
}

export function htmlToNodes(html: string): PdfNode[] {
  if (!/<(p|h[1-6]|ul|ol|blockquote|hr|br|div)\b/i.test(html)) html = html.split(/\n+/).map(line => `<p>${line}</p>`).join("")

  const nodes: PdfNode[] = []
  const lists: { ordered: boolean; count: number }[] = []
  const on = { bold: 0, italic: 0, code: 0, quote: 0 }
  let segments: PdfSegment[] = []
  let heading: 2 | 3 | 0 = 0
  let marker = ""

  function flush() {
    const done = tidy(segments)
    segments = []
    if (!done.length) return
    if (heading) nodes.push({ type: "heading", level: heading, segments: done })
    else if (lists.length) { nodes.push({ type: "listitem", marker, segments: done }); marker = "" }
    else nodes.push({ type: on.quote ? "blockquote" : "paragraph", segments: done })
  }

  for (const [token, slash, name] of html.replace(/\r\n?/g, "\n").matchAll(/<(\/?)([a-z][a-z0-9]*)[^>]*>|[^<]+|</gi)) {
    if (!name) {
      const text = decode(token.replace(/\n/g, " "))
      segments.push({ text, ...(on.bold && { bold: true }), ...(on.italic && { italic: true }), ...(on.code && { code: true }) })
      continue
    }
    const step = slash ? -1 : 1
    switch (name.toLowerCase()) {
      case "strong": case "b": case "mark": on.bold += step; break
      case "em": case "i": on.italic += step; break
      case "code": on.code += step; break
      case "br": segments.push({ text: "\n" }); break
      case "hr": flush(); nodes.push({ type: "divider" }); break
      case "blockquote": flush(); on.quote += step; break
      case "ul": case "ol":
        flush()
        if (slash) lists.pop()
        else lists.push({ ordered: name.toLowerCase() === "ol", count: 0 })
        break
      case "li": {
        flush()
        const list = lists.at(-1)
        if (!slash && list) marker = list.ordered ? `${++list.count}.` : "•"
        break
      }
      case "h1": case "h2": case "h3": case "h4": case "h5": case "h6":
        flush()
        heading = slash ? 0 : name === "h3" || name === "H3" ? 3 : 2
        break
      case "p": case "div": flush(); break
    }
  }
  flush()
  return nodes
}

/** O texto corrido de um conteúdo do editor, para resumos e buscas. */
export const htmlToText = (html: string) =>
  htmlToNodes(html).map(n => ("segments" in n ? n.segments.map(s => s.text).join("") : "")).filter(Boolean).join(" ").replace(/\s+/g, " ")

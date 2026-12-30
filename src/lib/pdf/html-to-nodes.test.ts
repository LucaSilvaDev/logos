import { describe, expect, it } from "vitest"
import { htmlToNodes } from "./html-to-nodes"

describe("htmlToNodes", () => {
  it("mantém o espaço em volta do negrito e do itálico", () => {
    expect(htmlToNodes("<p>Li e <strong>parei ali</strong>, sem <em>pressa</em>.</p>")).toEqual([
      { type: "paragraph", segments: [{ text: "Li e " }, { text: "parei ali", bold: true }, { text: ", sem " }, { text: "pressa", italic: true }, { text: "." }] },
    ])
  })
  it("numera a lista ordenada e guarda a formatação dos itens", () => {
    expect(htmlToNodes("<ol><li><p>Ler</p></li><li><p><strong>Orar</strong></p></li></ol><ul><li><p>Calar</p></li></ul>")).toEqual([
      { type: "listitem", marker: "1.", segments: [{ text: "Ler" }] },
      { type: "listitem", marker: "2.", segments: [{ text: "Orar", bold: true }] },
      { type: "listitem", marker: "•", segments: [{ text: "Calar" }] },
    ])
  })
  it("separa os parágrafos de uma citação", () => {
    expect(htmlToNodes("<blockquote><p>Um.</p><p>Dois.</p></blockquote>")).toEqual([
      { type: "blockquote", segments: [{ text: "Um." }] },
      { type: "blockquote", segments: [{ text: "Dois." }] },
    ])
  })
  it("aceita a nota rápida, que é texto puro", () => {
    expect(htmlToNodes("Voltar ao verso 28.\nLei &amp; graça &lt;3")).toEqual([
      { type: "paragraph", segments: [{ text: "Voltar ao verso 28." }] },
      { type: "paragraph", segments: [{ text: "Lei & graça <3" }] },
    ])
  })
  it("não inventa bloco em texto vazio", () => {
    expect(htmlToNodes("")).toEqual([])
    expect(htmlToNodes("<p></p><p> </p>")).toEqual([])
  })
})

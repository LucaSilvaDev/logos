import { describe, expect, it } from "vitest"
import { bibleHref } from "./bible-ref"

describe("bibleHref", () => {
  it("leva ao livro, capítulo e versículo", () => {
    expect(bibleHref("João 3:16")).toBe("/biblia?book=JHN&chapter=3&verse=16")
    expect(bibleHref("1 Coríntios 13:4-8")).toBe("/biblia?book=1CO&chapter=13&verse=4")
    expect(bibleHref("Salmos 1:1–2")).toBe("/biblia?book=PSA&chapter=1&verse=1")
  })
  it("aceita só o capítulo", () => {
    expect(bibleHref("Hebreus 11")).toBe("/biblia?book=HEB&chapter=11")
  })
  it("não inventa endereço para o que não é referência", () => {
    expect(bibleHref("Catecismo 12")).toBeNull()
    expect(bibleHref("Romanos")).toBeNull()
  })
})

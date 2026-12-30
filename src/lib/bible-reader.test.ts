import { describe, expect, it } from "vitest"
import { chapterOrder, isChapterOf, stepChapter } from "./bible-reader"

describe("stepChapter", () => {
  it("anda dentro do livro", () => {
    expect(stepChapter("JHN", 3, 1)).toMatchObject({ book: { id: "JHN" }, chapter: 4 })
    expect(stepChapter("JHN", 3, -1)).toMatchObject({ book: { id: "JHN" }, chapter: 2 })
  })
  it("continua no livro seguinte e volta para o último capítulo do anterior", () => {
    expect(stepChapter("GEN", 50, 1)).toMatchObject({ book: { id: "EXO" }, chapter: 1 })
    expect(stepChapter("EXO", 1, -1)).toMatchObject({ book: { id: "GEN" }, chapter: 50 })
    expect(stepChapter("MAL", 4, 1)).toMatchObject({ book: { id: "MAT" }, chapter: 1 })
  })
  it("para nas duas pontas da Bíblia", () => {
    expect(stepChapter("GEN", 1, -1)).toBeNull()
    expect(stepChapter("REV", 22, 1)).toBeNull()
  })
})

describe("isChapterOf", () => {
  it("só aceita capítulos que existem", () => {
    expect(isChapterOf("PSA", 150)).toBe(true)
    expect(isChapterOf("PSA", 151)).toBe(false)
    expect(isChapterOf("GEN", 0)).toBe(false)
    expect(isChapterOf("GEN", 1.5)).toBe(false)
    expect(isChapterOf("XXX", 1)).toBe(false)
  })
})

describe("chapterOrder", () => {
  it("segue a ordem da Bíblia", () => {
    expect(chapterOrder("EXO", 1)).toBeGreaterThan(chapterOrder("GEN", 50))
    expect(chapterOrder("GEN", 2)).toBeGreaterThan(chapterOrder("GEN", 1))
  })
})

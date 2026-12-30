import { describe, expect, it } from "vitest"
import { getPassage, PLAN_CONFIG } from "./reading-plan"

/** "Êxodo 39 a Levítico 2" vira a lista de capítulos daquele dia. */
function chaptersOf(passage: string, all: string[]) {
  const [from, to = from] = passage.split(" a ")
  const [, book, a, b = a] = from.match(/^(.+) (\d+)(?:–(\d+))?$/)!
  return all.slice(all.indexOf(`${book} ${a}`), all.indexOf(to === from ? `${book} ${b}` : to) + 1)
}

describe("getPassage", () => {
  it.each(Object.entries(PLAN_CONFIG))("%s passa uma vez por cada capítulo, em ordem", (id, { days, books }) => {
    const all = books.flatMap(([name, n]) => Array.from({ length: n }, (_, i) => `${name} ${i + 1}`))
    const read = Array.from({ length: days }, (_, i) => chaptersOf(getPassage(id, i + 1), all)).flat()
    expect(read).toEqual(all)
  })

  it("não repete o último capítulo da véspera", () => {
    expect(getPassage("1y", 1)).toBe("Gênesis 1–3")
    expect(getPassage("1y", 2)).toBe("Gênesis 4–6")
  })
})

import { describe, expect, it } from "vitest"
import { titleWidth } from "./title-width"

describe("titleWidth", () => {
  it("cresce com o texto e com letras largas", () => {
    expect(titleWidth("")).toBe(0)
    expect(titleWidth("João 1")).toBeLessThan(titleWidth("Gênesis 1"))
    expect(titleWidth("mmm")).toBeGreaterThan(titleWidth("iii"))
  })
})

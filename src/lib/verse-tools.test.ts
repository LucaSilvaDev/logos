import { describe, expect, it } from "vitest"
import { toolsHeight, toolsPlace } from "./verse-tools"

describe("cápsula do versículo", () => {
  it("no meio da página só empurra o resto para baixo", () => {
    expect(toolsPlace(200, 482, 640)).toEqual({ top: 215, gap: 80, up: 0 })
  })
  it("no pé da página o texto sobe e ela cabe inteira", () => {
    for (const [foot, w, h] of [[640, 482, 640], [560, 314, 600], [600, 314, 600]]) {
      const p = toolsPlace(foot, w, h)
      expect(p.up).toBeGreaterThan(0)
      expect(p.top + toolsHeight(w)).toBeLessThanOrEqual(h + 22)
      expect(p.top).toBeGreaterThan(foot - p.up)
    }
  })
})

import { describe, expect, it } from "vitest"
import { computeFold, constrain, cornerPoint, shouldCommit, toPolygon, type Fold, type Point } from "./page-fold"

const W = 400
const H = 600

function area(poly: Point[]) {
  return Math.abs(poly.reduce((sum, a, i) => {
    const b = poly[(i + 1) % poly.length]
    return sum + a.x * b.y - b.x * a.y
  }, 0)) / 2
}

function place([a, b, c, d, e, f]: Fold["matrix"], p: Point): Point {
  return { x: a * p.x + c * p.y + e, y: b * p.x + d * p.y + f }
}

describe("computeFold", () => {
  it("não dobra nada com a folha parada", () => {
    expect(computeFold({ x: W, y: H }, W, H, "bottom")).toBeNull()
  })

  it("virada por completo, o verso cobre exatamente a página da esquerda", () => {
    const fold = computeFold({ x: -W, y: H }, W, H, "bottom")!
    expect(fold.progress).toBe(1)
    expect(area(fold.back)).toBeCloseTo(W * H, 3)
    const topLeft = place(fold.matrix, { x: 0, y: 0 })
    const bottomRight = place(fold.matrix, { x: W, y: H })
    expect(topLeft.x).toBeCloseTo(-W); expect(topLeft.y).toBeCloseTo(0)
    expect(bottomRight.x).toBeCloseTo(0); expect(bottomRight.y).toBeCloseTo(H)
  })

  it.each([
    ["bottom", { x: 250, y: 520 }],
    ["bottom", { x: -120, y: 480 }],
    ["top", { x: 180, y: 90 }],
    ["top", { x: -300, y: 40 }],
  ] as const)("leva o canto %s até o dedo, sem espelhar nem perder papel", (corner, pointer) => {
    const fold = computeFold(pointer, W, H, corner)!
    const target = constrain(pointer, W, H, corner)
    const c = cornerPoint(W, H, corner)
    const moved = place(fold.matrix, { x: W - c.x, y: c.y })
    expect(moved.x).toBeCloseTo(target.x, 5)
    expect(moved.y).toBeCloseTo(target.y, 5)
    const [a, b, cc, d] = fold.matrix
    expect(a * d - b * cc).toBeCloseTo(1, 6)
    expect(area(fold.front) + area(fold.back)).toBeCloseTo(W * H, 3)
  })

  it("arraste reto dá um vinco vertical", () => {
    const fold = computeFold({ x: 200, y: H }, W, H, "bottom")!
    expect(Math.max(...fold.front.map(p => p.x))).toBeCloseTo(300)
    expect(Math.min(...fold.front.map(p => p.x))).toBeCloseTo(0)
  })
})

describe("constrain", () => {
  it("não deixa a folha se soltar da lombada", () => {
    const p = constrain({ x: 900, y: -900 }, W, H, "bottom")
    expect(Math.hypot(p.x, p.y - H)).toBeLessThanOrEqual(W + 1e-6)
    expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(Math.hypot(W, H) + 1e-6)
  })
})

describe("shouldCommit", () => {
  it("um gesto rápido vira mesmo com pouco caminho", () => {
    expect(shouldCommit(0.08, -0.9, 1)).toBe(true)
    expect(shouldCommit(0.92, 0.9, -1)).toBe(true)
  })
  it("um gesto rápido de volta cancela", () => {
    expect(shouldCommit(0.6, 0.9, 1)).toBe(false)
  })
  it("parado, decide pela distância", () => {
    expect(shouldCommit(0.2, 0, 1)).toBe(false)
    expect(shouldCommit(0.5, 0, 1)).toBe(true)
    expect(shouldCommit(0.5, 0, -1)).toBe(true)
  })
})

describe("toPolygon", () => {
  it("devolve um recorte vazio quando não sobra área", () => {
    expect(toPolygon([])).toBe("polygon(0 0, 0 0, 0 0)")
  })
})

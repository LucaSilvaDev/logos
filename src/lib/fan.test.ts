import { describe, expect, it } from "vitest"
import { FAN_OF_7, fanOffset, fanPose } from "./fan"

describe("leque", () => {
  it("dá a volta pelo caminho mais curto", () => {
    expect([0, 1, 2, 3, 4].map(i => fanOffset(i, 2, 5))).toEqual([-2, -1, 0, 1, 2])
    expect([0, 1, 2, 3, 4].map(i => fanOffset(i, 4, 5))).toEqual([1, 2, -2, -1, 0])
    expect(fanOffset(0, -7, 5)).toBe(2)
  })
  it("sempre deixa uma carta inteira na frente", () => {
    const poses = Array.from({ length: 7 }, (_, i) => fanPose(fanOffset(i, 3, 7), FAN_OF_7, 7))
    expect(poses.filter(p => p.near === 1)).toHaveLength(1)
    expect(poses.every(p => p.alpha === 1)).toBe(true)
  })
  it("a carta que troca de lado some antes de trocar", () => {
    expect(fanPose(3.5, FAN_OF_7, 7).alpha).toBe(0)
    expect(fanPose(-3.5, FAN_OF_7, 7).alpha).toBe(0)
  })
  it("os dois lados são espelhados", () => {
    const [l, r] = [fanPose(-1.4, FAN_OF_7, 7), fanPose(1.4, FAN_OF_7, 7)]
    expect(l.x).toBeCloseTo(-r.x)
    expect(l.turn).toBeCloseTo(-r.turn)
    expect(l.scale).toBeCloseTo(r.scale)
  })
})

export const K = 190
export const D = 21
export const F0 = 15

export type LiquidGeom = {
  W: number
  H: number
  C: number
  R: number
  COL: number
  PAD: number
  bead: number
}

export const PRIMARY_GEOM: LiquidGeom = {
  W: 520,
  H: 94,
  C: 22,
  R: 50,
  COL: 92,
  PAD: 30,
  bead: 76,
}

export const MORE_GEOM: LiquidGeom = {
  W: 0,
  H: 72,
  C: 18,
  R: 38,
  COL: 88,
  PAD: 24,
  bead: 56,
}

export function geomForCount(base: LiquidGeom, n: number): LiquidGeom {
  return { ...base, W: base.PAD * 2 + base.COL * Math.max(1, n) }
}

export function cxOf(geom: LiquidGeom, i: number) {
  return geom.PAD + geom.COL * i + geom.COL / 2
}

export function reach(r: number, f: number) {
  const inner = (r + f) ** 2 - f ** 2
  return Math.sqrt(Math.max(inner, 1))
}

export function skinFlat(geom: LiquidGeom) {
  const { W, H, C } = geom
  return [
    `M${C},0 H${W - C}`,
    `A${C},${C} 0 0 1 ${W},${C}`,
    `V${H - C} A${C},${C} 0 0 1 ${W - C},${H}`,
    `H${C} A${C},${C} 0 0 1 0,${H - C}`,
    `V${C} A${C},${C} 0 0 1 ${C},0 Z`,
  ].join(" ")
}

export function skinPath(geom: LiquidGeom, cx: number, fL: number, fR: number) {
  const { W, H, C, R } = geom
  const xl = cx - reach(R, fL)
  const xr = cx + reach(R, fR)
  const tl = {
    x: xl + ((cx - xl) * fL) / (R + fL),
    y: -fL + (fL * fL) / (R + fL),
  }
  const tr = {
    x: xr + ((cx - xr) * fR) / (R + fR),
    y: -fR + (fR * fR) / (R + fR),
  }
  return [
    `M${C},0 H${xl}`,
    `A${fL},${fL} 0 0 0 ${tl.x},${tl.y}`,
    `A${R},${R} 0 0 1 ${tr.x},${tr.y}`,
    `A${fR},${fR} 0 0 0 ${xr},0`,
    `H${W - C} A${C},${C} 0 0 1 ${W},${C}`,
    `V${H - C} A${C},${C} 0 0 1 ${W - C},${H}`,
    `H${C} A${C},${C} 0 0 1 0,${H - C}`,
    `V${C} A${C},${C} 0 0 1 ${C},0 Z`,
  ].join(" ")
}

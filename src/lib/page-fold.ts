// Geometria da folha que vira. Sem DOM, para poder ser testada.
//
// Sistema de coordenadas: a página direita, com a lombada em x = 0 e a borda
// livre em x = w. O canto agarrado (C) está em (w, 0) ou (w, h) e o ponto P é
// onde ele se encontra agora: x = w é a folha parada, x = -w é a folha virada.
//
// O vinco é a mediatriz entre C e P. O lado de C dobra e aparece refletido, e o
// verso da folha é o espelho da frente. Duas reflexões seguidas dão uma rotação,
// então o texto do verso nunca sai invertido.

export type Point = { x: number; y: number }
export type Corner = "top" | "bottom"

export interface Shade {
  /** Ângulo CSS do gradiente, em graus. */
  angle: number
  /** Posição do vinco ao longo do gradiente, em px. */
  at: number
}

export interface Fold {
  /** Parte da frente que continua plana (coordenadas da página). */
  front: Point[]
  /** Parte dobrada, nas coordenadas do verso. */
  back: Point[]
  /** matrix(a, b, c, d, e, f) do verso, com origem em 0 0. */
  matrix: [number, number, number, number, number, number]
  /** Sombra sobre a página que está aparecendo embaixo. */
  underShade: Shade
  /** Luz e sombra sobre o verso dobrado. */
  backShade: Shade
  /** 0 = parada, 1 = virada. */
  progress: number
}

export function cornerPoint(w: number, h: number, corner: Corner): Point {
  return { x: w, y: corner === "bottom" ? h : 0 }
}

function within(p: Point, center: Point, radius: number): Point {
  const dx = p.x - center.x
  const dy = p.y - center.y
  const d = Math.hypot(dx, dy)
  if (d <= radius || d === 0) return p
  return { x: center.x + (dx / d) * radius, y: center.y + (dy / d) * radius }
}

/** Papel não estica: o canto fica preso às duas pontas da lombada. */
export function constrain(p: Point, w: number, h: number, corner: Corner): Point {
  const cy = corner === "bottom" ? h : 0
  const near = within(p, { x: 0, y: cy }, w)
  return within(near, { x: 0, y: h - cy }, Math.hypot(w, h))
}

/** Recorta o polígono, mantendo os pontos com side(p) >= 0. */
function clip(poly: Point[], side: (p: Point) => number): Point[] {
  const out: Point[] = []
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]
    const sa = side(a)
    const sb = side(b)
    if (sa >= 0) out.push(a)
    if ((sa > 0 && sb < 0) || (sa < 0 && sb > 0)) {
      const t = sa / (sa - sb)
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
    }
  })
  return out
}

function shadeFrom(dir: Point, through: Point, w: number, h: number): Shade {
  const length = Math.abs(w * dir.x) + Math.abs(h * dir.y)
  const along = (through.x - w / 2) * dir.x + (through.y - h / 2) * dir.y
  return { angle: (Math.atan2(dir.x, -dir.y) * 180) / Math.PI, at: along + length / 2 }
}

/** Devolve null quando a folha está parada: não há vinco para desenhar. */
export function computeFold(pointer: Point, w: number, h: number, corner: Corner): Fold | null {
  const c = cornerPoint(w, h, corner)
  const p = constrain(pointer, w, h, corner)
  const d = Math.hypot(p.x - c.x, p.y - c.y)
  if (d < 0.5) return null

  const n = { x: (p.x - c.x) / d, y: (p.y - c.y) / d }
  const m = { x: (p.x + c.x) / 2, y: (p.y + c.y) / 2 }
  const side = (q: Point) => (q.x - m.x) * n.x + (q.y - m.y) * n.y

  const page: Point[] = [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }]
  const folded = clip(page, q => -side(q))

  // O verso (u, v) vem de (w - u, v) na frente; depois reflete no vinco.
  const k = 2 * side({ x: w, y: 0 })
  return {
    front: clip(page, side),
    back: folded.map(q => ({ x: w - q.x, y: q.y })),
    matrix: [
      2 * n.x * n.x - 1, 2 * n.x * n.y,
      -2 * n.x * n.y, 1 - 2 * n.y * n.y,
      w - k * n.x, -k * n.y,
    ],
    underShade: shadeFrom({ x: -n.x, y: -n.y }, m, w, h),
    backShade: shadeFrom({ x: n.x, y: -n.y }, { x: w - m.x, y: m.y }, w, h),
    progress: Math.min(1, Math.max(0, (w - p.x) / (2 * w))),
  }
}

export function toPolygon(points: Point[]): string {
  if (points.length < 3) return "polygon(0 0, 0 0, 0 0)"
  return `polygon(${points.map(p => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(", ")})`
}

/** Ao soltar: termina a virada ou devolve a folha? velocity em px/ms, + para a direita. */
export function shouldCommit(progress: number, velocity: number, dir: 1 | -1): boolean {
  const done = dir === 1 ? progress : 1 - progress
  const push = -velocity * dir
  if (push > 0.35) return true
  if (push < -0.35) return false
  return done > 0.32
}

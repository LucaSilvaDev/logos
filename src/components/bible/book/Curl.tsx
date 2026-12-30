import type { Point } from "@/lib/page-fold"

/** Quanto o canto de baixo fica levantado com o livro parado. */
export const curlOf = (spread: boolean): Point => (spread ? { x: 62, y: 56 } : { x: 48, y: 44 })

const BOX = 96
const EDGE = 26

/** O canto da próxima folha, levantado. Usa o mesmo vinco de computeFold(): a virada começa exatamente daqui.
 *  Origem no canto da página, com x para a esquerda e y para cima negativos. */
export function Curl({ lift: { x, y } }: { lift: Point }) {
  const d2 = x * x + y * y
  const a = d2 / (2 * x)
  const b = d2 / (2 * y)
  const bulge = 1 - 5.5 / Math.hypot(a / 2, b / 2)
  const mid = `${(-a / 2) * bulge},${(-b / 2) * bulge}`
  const toward = (px: number, py: number, length: number) => `${-x + ((px + x) * EDGE) / length},${-y + ((py + y) * EDGE) / length}`
  const r = Math.min(30, a, b)
  const line = { gradientUnits: "userSpaceOnUse" as const, x1: -a / 2, y1: -b / 2 }
  return (
    <svg className="bk-curl" viewBox={`${-BOX} ${-BOX} ${BOX} ${BOX}`} width={BOX} height={BOX} aria-hidden>
      <defs>
        <linearGradient id="bk-curl-up" {...line} x2={-x} y2={-y}>
          <stop offset="0" /><stop offset=".16" /><stop offset=".36" /><stop offset=".74" /><stop offset="1" />
        </linearGradient>
        <linearGradient id="bk-curl-under" {...line} x2="0" y2="0"><stop offset="0" /><stop offset=".5" /><stop offset="1" /></linearGradient>
      </defs>
      <path d={`M${-a},0 L${-r},0 Q0,0 0,${-r} L0,${-b} Q${mid} ${-a},0 Z`} fill="url(#bk-curl-under)" />
      <path className="bk-curl-flap" d={`M${-a},0 L${toward(-a, 0, a)} Q${-x},${-y} ${toward(0, -b, b)} L0,${-b} Q${mid} ${-a},0 Z`} fill="url(#bk-curl-up)" />
    </svg>
  )
}

/** Um degrau do leque: x e y em partes do tamanho da carta, giro em graus e escala. */
type Step = readonly [x: number, y: number, turn: number, scale: number]
export type FanSpread = readonly Step[]

/** As duas aberturas do desenho: da carta da frente para a mais afastada. */
export const FAN_OF_5: FanSpread = [[0, 0, 0, 1], [0.526, 0.032, 6, 0.9], [1, 0.104, 12, 0.8]]
export const FAN_OF_7: FanSpread = [[0, 0, 0, 1], [0.568, 0.045, 5.5, 0.94], [1.097, 0.132, 11, 0.86], [1.606, 0.255, 17, 0.78]]

/** Distância até a carta da frente pelo caminho mais curto: o leque dá a volta. */
export function fanOffset(index: number, at: number, count: number) {
  const half = count / 2
  return ((((index - at + half) % count) + count) % count) - half
}

/** Onde a carta fica a essa distância. Depois da última posição ela some por trás. */
export function fanPose(offset: number, spread: FanSpread, count: number) {
  const far = Math.abs(offset)
  const side = Math.sign(offset)
  const last = spread.length - 1
  const i = Math.min(Math.floor(far), last)
  const from = spread[i]
  const to = spread[i + 1] ?? [from[0] * 0.9, from[1], from[2], from[3] * 0.9]
  const mix = (k: 0 | 1 | 2 | 3) => from[k] + (to[k] - from[k]) * (far - i)
  return {
    x: side * mix(0), y: mix(1), turn: side * mix(2), scale: mix(3),
    alpha: far <= last ? 1 : Math.max(0, 1 - (far - last) / (count / 2 - last)),
    near: Math.max(0, 1 - far),
    right: Math.min(1, Math.max(0, offset)),
  }
}

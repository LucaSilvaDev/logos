/** Altura da cápsula de ações: uma linha, ou duas quando a página é estreita. Igual a .vt em book.css. */
export const toolsHeight = (textW: number) => (textW >= 480 ? 56 : 104)

const ABOVE = 15
const BELOW = 9
/** Quanto a cápsula pode descer na margem de baixo da página. */
const MARGIN = 22

/** Abre espaço embaixo do versículo: onde a cápsula entra, quanto o resto desce e,
 *  perto do pé da página, quanto o texto todo sobe para ela caber. */
export function toolsPlace(foot: number, textW: number, textH: number) {
  const height = toolsHeight(textW)
  const up = Math.max(0, Math.ceil(foot + ABOVE + height - (textH + MARGIN)))
  return { top: Math.round(foot + ABOVE - up), gap: ABOVE + height + BELOW, up }
}

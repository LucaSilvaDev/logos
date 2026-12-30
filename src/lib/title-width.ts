/** Largura aproximada de um título, em em: quem define o tamanho dele para caber numa linha. */
export function titleWidth(line: string) {
  let em = 0
  for (const c of line) em += /[ilíjtfr1 ]/.test(c) ? 0.28 : /[mw]/i.test(c) ? 0.84 : c !== c.toLowerCase() ? 0.62 : 0.53
  return em
}

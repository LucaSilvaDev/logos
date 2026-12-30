// O servidor roda em UTC: sem o fuso, tudo o que se faz à noite no Brasil sairia com a data de amanhã.
const ZONE = { timeZone: "America/Sao_Paulo" } as const

const short = new Intl.DateTimeFormat("pt-BR", { ...ZONE, day: "numeric", month: "short" })
const shortYear = new Intl.DateTimeFormat("pt-BR", { ...ZONE, day: "numeric", month: "short", year: "numeric" })
const long = new Intl.DateTimeFormat("pt-BR", { ...ZONE, day: "numeric", month: "long", year: "numeric" })
const hour = new Intl.DateTimeFormat("en-GB", { ...ZONE, hour: "2-digit" })
const isoDay = new Intl.DateTimeFormat("en-CA", ZONE)

const plain = (text: string) => text.replace(/ de /g, " ").replace(/\./g, "")

/** "29 dez" */
export const shortDay = (date: Date) => plain(short.format(date))
/** "29 dez 2026" */
export const shortDayYear = (date: Date) => plain(shortYear.format(date))
/** "29 de dezembro de 2026" */
export const longDay = (date: Date) => long.format(date)
/** Dias corridos desde 1970, contados à meia-noite de Brasília. */
export const dayNumber = (date = new Date()) => Date.parse(isoDay.format(date)) / 86_400_000

/** "Hoje", "Ontem" ou "29 dez" */
export function nearDay(date: Date, now = new Date()) {
  const days = dayNumber(now) - dayNumber(date)
  return days === 0 ? "Hoje" : days === 1 ? "Ontem" : shortDay(date)
}

export function hourInBrazil(date = new Date()) {
  return Number(hour.format(date)) % 24
}

export function greeting(date = new Date()) {
  const h = hourInBrazil(date)
  return h < 5 || h >= 18 ? "Boa noite" : h < 12 ? "Bom dia" : "Boa tarde"
}

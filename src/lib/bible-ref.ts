import { BOOKS } from "@/lib/reading-plan"

const ID_BY_NAME = new Map(BOOKS.map(b => [b.name.toLowerCase(), b.id]))

/** "João 3:16" vira o endereço do leitor já no versículo. null se não for uma referência. */
export function bibleHref(ref: string): string | null {
  const match = ref.trim().match(/^(.+?)\s+(\d+)(?::(\d+))?/)
  const id = match && ID_BY_NAME.get(match[1].toLowerCase())
  if (!id) return null
  return `/biblia?book=${id}&chapter=${match[2]}${match[3] ? `&verse=${match[3]}` : ""}`
}

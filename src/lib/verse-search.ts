import { Prisma } from "@/generated/prisma/client"
import { db } from "@/lib/db"
import { BOOKS } from "@/lib/reading-plan"

export interface VerseHit { id: string; book: string; chapter: number; verse: number; version: string; text: string }

const CANON = BOOKS.map(b => b.id).join(" ")

/**
 * Versículos guardados que contêm o texto, na ordem da Bíblia. Palavra que começa com ele vem antes:
 * "deus" encontra "Deus" e só depois "judeus". Sem versão, cada versículo aparece uma vez, de preferência na NVI.
 */
export function searchVerses(query: string, limit: number, version?: string) {
  const like = query.replace(/[\\%_]/g, "\\$&")
  return db.$queryRaw<VerseHit[]>`
    SELECT id, book, chapter, verse, version, text ${version ? Prisma.empty : Prisma.sql`, MAX(version = 'nvi') AS preferred`}
    FROM "BibleVerse"
    WHERE text LIKE ${`%${like}%`} ESCAPE '\\' ${version ? Prisma.sql`AND version = ${version}` : Prisma.sql`GROUP BY book, chapter, verse`}
    ORDER BY (' ' || text LIKE ${`% ${like}%`} ESCAPE '\\') DESC, instr(${CANON}, book), chapter, verse
    LIMIT ${limit}`
}

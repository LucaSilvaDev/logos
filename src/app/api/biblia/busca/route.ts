import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { BOOK_ID_NAMES } from "@/lib/reading-plan"
import { searchVerses } from "@/lib/verse-search"

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const q = (searchParams.get("q") ?? "").trim().slice(0, 200)
  const version = searchParams.get("version") ?? "nvi"
  if (!q) return NextResponse.json({ results: [], total: 0 })

  try {
    const [rows, total] = await Promise.all([
      searchVerses(q, 60, version),
      db.bibleVerse.count({ where: { version, text: { contains: q } } }),
    ])
    return NextResponse.json({
      results: rows.map(r => ({
        bookName: BOOK_ID_NAMES[r.book] ?? r.book, bookId: r.book, chapter: r.chapter, verse: r.verse, text: r.text,
      })),
      total,
    })
  } catch (err) {
    console.error("[biblia/busca]", err)
    return NextResponse.json({ error: "Erro ao buscar versículos.", results: [] }, { status: 500 })
  }
}

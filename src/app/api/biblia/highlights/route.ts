import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { NextResponse } from "next/server"
import { z } from "zod"

const createSchema = z.object({
  book:       z.string().min(2).max(5),
  chapter:    z.number().int().min(1),
  verseStart: z.number().int().min(1),
  verseEnd:   z.number().int().min(1),
  version:    z.string().min(2).max(10),
  color:      z.enum(["yellow", "green", "blue", "red", "purple"]),
})

const deleteSchema = z.object({
  book:    z.string().min(2).max(5),
  chapter: z.number().int().min(1),
  verse:   z.number().int().min(1),
  version: z.string().min(2).max(10),
})

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json([], { status: 200 })

  const { searchParams } = new URL(req.url)
  const book    = searchParams.get("book") ?? ""
  const chapter = parseInt(searchParams.get("chapter") ?? "0")
  const version = searchParams.get("version") ?? ""

  if (!book || !version) return NextResponse.json([])

  // Sem capítulo: a cor do grifo mais novo de cada capítulo do livro.
  if (!chapter) {
    const inks = await db.highlight.findMany({
      where: { userId: session.user.id, book, version },
      orderBy: { createdAt: "desc" },
      distinct: ["chapter"],
      select: { chapter: true, color: true },
    })
    return NextResponse.json(inks)
  }

  const highlights = await db.highlight.findMany({
    where: { userId: session.user.id, book, chapter, version },
    select: { verseStart: true, verseEnd: true, color: true },
  })

  return NextResponse.json(highlights)
}

const MAX_HIGHLIGHTS_PER_USER = 5000

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 })

  const total = await db.highlight.count({ where: { userId: session.user.id } })
  if (total >= MAX_HIGHLIGHTS_PER_USER) {
    return NextResponse.json({ error: "Limite de destaques atingido" }, { status: 429 })
  }

  const { book, chapter, verseStart, verseEnd, version, color } = parsed.data

  // Troca o grifo que já cobre estes versículos; os dois passos valem juntos ou nenhum vale.
  const [, highlight] = await db.$transaction([
    db.highlight.deleteMany({
      where: { userId: session.user.id, book, chapter, version, verseStart: { lte: verseEnd }, verseEnd: { gte: verseStart } },
    }),
    db.highlight.create({
      data: { userId: session.user.id, book, chapter, verseStart, verseEnd, version, color },
    }),
  ])

  return NextResponse.json(highlight)
}

export async function DELETE(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const parsed = deleteSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 })

  const { verse, ...where } = parsed.data
  await db.highlight.deleteMany({
    where: { ...where, userId: session.user.id, verseStart: { lte: verse }, verseEnd: { gte: verse } },
  })

  return NextResponse.json({ ok: true })
}

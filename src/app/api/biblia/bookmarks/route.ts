import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { NextResponse } from "next/server"
import { z } from "zod"

const createSchema = z.object({
  book:    z.string().min(2).max(5),
  chapter: z.number().int().min(1),
  verse:   z.number().int().min(1).optional(),
  version: z.string().min(2).max(10),
  label:   z.string().max(100).optional(),
})

const deleteSchema = createSchema.pick({ book: true, chapter: true, version: true }).extend({ verse: z.number().int().min(1) })

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json([])

  const { searchParams } = new URL(req.url)
  const book    = searchParams.get("book") ?? ""
  const chapter = parseInt(searchParams.get("chapter") ?? "0")
  const version = searchParams.get("version") ?? ""

  if (!book || !chapter || !version) return NextResponse.json([])

  const bookmarks = await db.bookmark.findMany({
    where: { userId: session.user.id, book, chapter, version },
    select: { verse: true, label: true },
  })

  return NextResponse.json(bookmarks)
}

const MAX_BOOKMARKS_PER_USER = 5000

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json().catch(() => null)
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 })

  const total = await db.bookmark.count({ where: { userId: session.user.id } })
  if (total >= MAX_BOOKMARKS_PER_USER) {
    return NextResponse.json({ error: "Limite de marcadores atingido" }, { status: 429 })
  }

  const { book, chapter, verse, version, label } = parsed.data

  const bookmark = await db.bookmark.create({
    data: {
      userId: session.user.id,
      book,
      chapter,
      verse:  verse ?? null,
      version,
      label:  label ?? null,
    },
  })

  return NextResponse.json(bookmark)
}

export async function DELETE(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const parsed = deleteSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Invalid data" }, { status: 400 })

  await db.bookmark.deleteMany({ where: { ...parsed.data, userId: session.user.id } })

  return NextResponse.json({ ok: true })
}

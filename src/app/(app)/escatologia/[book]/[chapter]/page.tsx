import { notFound } from "next/navigation"
import { auth } from "@/lib/auth"
import { bibleHref } from "@/lib/bible-ref"
import { db } from "@/lib/db"
import { isProphetic } from "@/lib/prophetic-books"
import { ProphecyForm } from "./ProphecyForm"

export default async function EschatologyChapterPage({ params }: { params: Promise<{ book: string; chapter: string }> }) {
  const p = await params
  const book = decodeURIComponent(p.book)
  const chapter = Number(p.chapter)
  if (!isProphetic(book, chapter)) notFound()

  const session = await auth()
  const note = await db.eschatologyNote.findUnique({
    where: { userId_book_chapter: { userId: session!.user!.id!, book, chapter } },
  })

  return (
    <ProphecyForm
      book={book} chapter={chapter} readHref={bibleHref(`${book} ${chapter}`) ?? "/biblia"} title={note?.title ?? `${book} ${chapter}`}
      saved={{
        historicalFulfillment: note?.historicalFulfillment ?? "",
        futureProphecy: note?.futureProphecy ?? "",
        tribulationNote: note?.tribulationNote ?? "",
        christReturnNote: note?.christReturnNote ?? "",
        generalNotes: note?.generalNotes ?? "",
      }}
    />
  )
}

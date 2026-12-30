import { notFound } from "next/navigation"
import { StudyNoteForm } from "@/components/editor/StudyNoteForm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"

export default async function EditarNotaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  const note = await db.studyNote.findFirst({
    where: { id, userId: session!.user!.id! },
    select: { id: true, title: true, book: true, chapter: true, verse: true, type: true, tags: true, content: true },
  })
  if (!note) notFound()
  return <StudyNoteForm draft={{ ...note, tags: note.tags ?? "" }} />
}

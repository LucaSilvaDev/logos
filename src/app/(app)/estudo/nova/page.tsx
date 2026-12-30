import { StudyNoteForm } from "@/components/editor/StudyNoteForm"
import { ALL_BOOK_NAMES, BOOK_ID_NAMES } from "@/lib/reading-plan"

type Search = { book?: string; chapter?: string; verse?: string }

export default async function NovaNotaPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { book = "", chapter, verse } = await searchParams
  const name = BOOK_ID_NAMES[book] ?? book
  return (
    <StudyNoteForm draft={{
      title: "", content: "", tags: "", type: "exegesis",
      book: ALL_BOOK_NAMES.includes(name) ? name : "Romanos",
      chapter: Number(chapter) || null, verse: Number(verse) || null,
    }} />
  )
}

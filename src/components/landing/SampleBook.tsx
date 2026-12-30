"use client"

import { useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { BibleBook } from "@/components/bible/book/BibleBook"
import { BOOKS } from "@/lib/reading-plan"
import { JOHN_1 } from "./john-1"

const JOHN = BOOKS.find(b => b.id === "JHN")!
const CHAPTERS = { "JHN-1-blivre": JOHN_1 }
const NONE = {}
const NOBODY = new Set<number>()
const never = () => () => {}
const nothing = () => {}

/** O leitor de verdade, com um capítulo de texto aberto. Tocar num versículo o grifa. */
export function SampleBook() {
  const router = useRouter()
  const inBrowser = useSyncExternalStore(never, () => true, () => false)
  const [highlighted, setHighlighted] = useState<Record<string, string>>({ "JHN-1-4": "yellow" })
  const [read, setRead] = useState(false)

  function toggleVerse(verse: number) {
    setHighlighted(marks => {
      const { [`JHN-1-${verse}`]: mark, ...rest } = marks
      return mark ? rest : { ...rest, [`JHN-1-${verse}`]: "yellow" }
    })
  }

  return (
    <div className="bk-reader lp-book">
      {inBrowser && (
        <BibleBook
          sample
          book={JOHN} chapter={1} version="blivre" chapters={CHAPTERS} errors={NONE}
          fontSize="md" landingVerse={null}
          highlighted={highlighted} bookmarked={NONE} verseNotes={NONE}
          selectedVerses={NOBODY} toggleVerse={toggleVerse}
          readChapters={read ? new Set(["JHN-1"]) : new Set()} readSaving={false} toggleRead={async () => setRead(r => !r)}
          retry={nothing} goTo={nothing} overlayOpen={false}
          setShowBookModal={() => router.push("/cadastro")} setShowChapterModal={() => router.push("/cadastro")}
        />
      )}
    </div>
  )
}

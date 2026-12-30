"use client"

import { useMemo, useState } from "react"
import {
  X, Search, Scale, Landmark, Music2, Mountain, Wind, BookOpen,
  Church, Mail, UserCheck, MessagesSquare, Eye,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { BOOK_CATEGORIES, AT_GROUPS, NT_GROUPS, getBookCategory } from "@/lib/bible-categories"
import { BOOK_MAP, HL_COLORS } from "@/lib/bible-reader"
import { CircularOrbitPicker, type OrbitItem } from "@/components/picker/CircularOrbitPicker"
import "@/components/picker/circular-orbit-picker.css"
import { ReaderDialog } from "@/components/bible/ReaderPanel"
import type { BiblePageState } from "@/hooks/useBiblePage"

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  law: Scale,
  history_at: Landmark,
  poetry: Music2,
  major_prophets: Mountain,
  minor_prophets: Wind,
  gospels: BookOpen,
  history_nt: Church,
  paul_letters: Mail,
  pastoral_letters: UserCheck,
  general_letters: MessagesSquare,
  prophecy: Eye,
}

const INK = Object.fromEntries(HL_COLORS.map(c => [c.id, c.style]))

const ORBIT_GROUPS = [...AT_GROUPS, ...NT_GROUPS]

const ORBIT_ITEMS: OrbitItem[] = ORBIT_GROUPS.map(group => ({
  id: group.category,
  label: BOOK_CATEGORIES[group.category].label,
  accent: BOOK_CATEGORIES[group.category].accent,
  icon: CATEGORY_ICONS[group.category] ?? BookOpen,
}))

// ── Capítulos ─────────────────────────────────────────────────────────────────

type ChapterModalProps = Pick<BiblePageState,
  "book" | "chapter" | "readChapters" | "chapterInks" | "showChapterModal" | "setShowChapterModal" | "goTo"
>

export function ChapterModal({
  book, chapter, readChapters, chapterInks, showChapterModal, setShowChapterModal, goTo,
}: ChapterModalProps) {
  if (!showChapterModal) return null
  const close = () => setShowChapterModal(false)
  const read = Array.from({ length: book.chapters }, (_, k) => k + 1).filter(n => readChapters.has(`${book.id}-${n}`)).length

  return (
    <ReaderDialog label={`Capítulos de ${book.name}`} className="rd-chapters" onClose={close}>
      <header className="rp-head">
        <div>
          <h2 className="rp-title">{book.name}</h2>
          <p className="rd-sub">{read === 0 ? `${book.chapters} ${book.chapters === 1 ? "capítulo" : "capítulos"}` : `${read} de ${book.chapters} lidos`}</p>
        </div>
        <button type="button" className="rp-close" onClick={close} aria-label="Fechar"><X aria-hidden /></button>
      </header>
      <div className="rd-scroll rd-chapter-grid">
        {Array.from({ length: book.chapters }, (_, k) => k + 1).map(n => {
          const isRead = readChapters.has(`${book.id}-${n}`)
          const ink = INK[chapterInks[n]]
          return (
            <button
              key={n}
              type="button"
              autoFocus={n === chapter}
              aria-current={n === chapter ? "page" : undefined}
              aria-label={`Capítulo ${n}${isRead ? ", lido" : ""}${ink ? ", com grifo" : ""}`}
              onClick={() => { goTo(book.id, n); close() }}
              className={cn("rd-chapter", n === chapter && "is-on", isRead && "is-read")}
            >
              {n}{ink && <i style={{ background: ink }} aria-hidden />}
            </button>
          )
        })}
      </div>
    </ReaderDialog>
  )
}

// ── Book selector ─────────────────────────────────────────────────────────────

type BookModalProps = Pick<BiblePageState,
  "book" | "tab" | "filter" | "filteredBooks" | "showBookModal" |
  "setTab" | "setFilter" | "setShowBookModal" | "setShowChapterModal" | "changeBook"
>

export function BookModal(props: BookModalProps) {
  return props.showBookModal ? <BookDialog {...props} /> : null
}

function BookDialog({
  book, tab, filter, filteredBooks,
  setTab, setFilter, setShowBookModal, setShowChapterModal, changeBook,
}: BookModalProps) {
  const initialCat = getBookCategory(book.id)?.category ?? "gospels"
  const [orbitCat, setOrbitCat] = useState(initialCat)

  const orbitBooks = useMemo(() => {
    const group = ORBIT_GROUPS.find(g => g.category === orbitCat)
    return (group?.ids ?? []).map(id => BOOK_MAP[id]).filter(Boolean)
  }, [orbitCat])

  const close = () => { setShowBookModal(false); setFilter("") }
  const pick = (b: Parameters<typeof changeBook>[0]) => { changeBook(b); close(); if (b.chapters > 1) setShowChapterModal(true) }

  return (
    <ReaderDialog label="Escolher o livro" className="rd-books" onClose={close}>
    <div className="md:hidden fixed inset-0">
      <CircularOrbitPicker
        items={ORBIT_ITEMS}
        value={orbitCat}
        onChange={item => setOrbitCat(item.id)}
      />
      <button
        type="button"
        className="orbit-close"
        aria-label="Fechar"
        onClick={close}
      >
        <X className="w-5 h-5" />
      </button>
      <div className="orbit-books" role="list">
        {orbitBooks.map(b => (
          <button
            key={b.id}
            type="button"
            role="listitem"
            className={cn("orbit-book", book.id === b.id && "is-on")}
            onClick={() => pick(b)}
          >
            {b.name}
          </button>
        ))}
      </div>
    </div>

    <div className="hidden md:flex rd-books-wide">
      <header className="rp-head">
        <div className="rd-tabs" role="group" aria-label="Testamento">
          {(["AT", "NT"] as const).map(t => (
            <button key={t} type="button" aria-pressed={tab === t && !filter.trim()} onClick={() => { setTab(t); setFilter("") }}
              className={cn("rd-tab", tab === t && !filter.trim() && "is-on")}>
              {t === "AT" ? "Antigo Testamento" : "Novo Testamento"}
            </button>
          ))}
        </div>
        <label className="rd-search">
          <Search aria-hidden />
          <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="Nome do livro" aria-label="Procurar um livro pelo nome" />
        </label>
        <button type="button" className="rp-close" onClick={close} aria-label="Fechar"><X aria-hidden /></button>
      </header>

      <div className="rd-scroll">
        {filter.trim() ? (
          filteredBooks.length > 0
            ? <BookGrid books={filteredBooks} current={book.id} onPick={pick} />
            : <p className="rd-sub">Nenhum livro com “{filter.trim()}”.</p>
        ) : (tab === "AT" ? AT_GROUPS : NT_GROUPS).map(group => (
          <section key={group.category} className="rd-group">
            <h3>{BOOK_CATEGORIES[group.category].label}</h3>
            <BookGrid books={group.ids.map(id => BOOK_MAP[id]).filter(Boolean)} current={book.id} onPick={pick} />
          </section>
        ))}
      </div>
    </div>
    </ReaderDialog>
  )
}

function BookGrid({ books, current, onPick }: {
  books: BiblePageState["filteredBooks"]
  current: string
  onPick: (b: BiblePageState["filteredBooks"][number]) => void
}) {
  return (
    <div className="rd-book-grid">
      {books.map(b => (
        <button key={b.id} type="button" aria-current={current === b.id ? "true" : undefined}
          onClick={() => onPick(b)} className={cn("rd-book", current === b.id && "is-on")}>
          {b.name}
        </button>
      ))}
    </div>
  )
}

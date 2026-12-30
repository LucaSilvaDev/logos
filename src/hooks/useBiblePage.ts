"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { BOOKS, BOOK_ID_NAMES } from "@/lib/reading-plan"
import {
  VERSIONS, chapterKey, stepChapter, readUrlPos, readSavedPos, readSavedFont,
  generateVerseImage,
  type Verse, type BibleVersion, type FontSize, type ApiError,
} from "@/lib/bible-reader"
import { sanitizeVerses } from "@/lib/bible-parsers"

const NO_VERSES: Verse[] = []

const ERROR_CODES: Record<string, Exclude<ApiError, null>> = {
  AUTH_REQUIRED: "AUTH_REQUIRED",
  RATE_LIMIT: "RATE_LIMIT",
  NOT_LICENSED: "NOT_LICENSED",
  OFFLINE: "OFFLINE",
}

const JSON_HEADERS = { "Content-Type": "application/json" }

// fetch só rejeita sem rede; um 4xx/5xx também precisa desfazer a tela.
async function send(url: string, method: "POST" | "DELETE", body: unknown) {
  const res = await fetch(url, { method, headers: JSON_HEADERS, body: JSON.stringify(body) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

// Uma falha do servidor não pode apagar da tela as marcações já carregadas.
function getOk(res: Response) {
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

// Troca só as entradas de um capítulo: as dos vizinhos já carregados ficam,
// para a página que está virando aparecer com os grifos no lugar.
function replaceChapter<T>(prev: Record<string, T>, prefix: string, entries: Record<string, T>) {
  const next: Record<string, T> = {}
  for (const k in prev) if (!k.startsWith(prefix)) next[k] = prev[k]
  return Object.assign(next, entries)
}

export function useBiblePage() {
  const [pos0] = useState(() => readUrlPos() ?? readSavedPos())

  const [book,    setBook]    = useState(() => pos0?.book    ?? BOOKS[0])
  const [chapter, setChapter] = useState(() => pos0?.chapter ?? 1)
  const [version, setVersion] = useState<BibleVersion>(() => pos0?.version ?? "nvi")
  const [fontSize, setFontSize] = useState<FontSize>(readSavedFont)
  const [toast, setToast] = useState("")

  const [tab,    setTab]    = useState<"AT" | "NT">(() => pos0?.book.testament ?? "AT")
  const [filter, setFilter] = useState("")

  const [highlighted, setHighlighted] = useState<Record<string, string>>({})
  const [chapterInks, setChapterInks] = useState<Record<number, string>>({})
  const [inkSaves,    setInkSaves]    = useState(0)
  const [bookmarked,  setBookmarked]  = useState<Record<string, boolean>>({})
  const [verseNotes,  setVerseNotes]  = useState<Record<string, { id: string; text: string }>>({})

  const [noteVerse,   setNoteVerse]   = useState<number | null>(null)
  const [noteText,    setNoteText]    = useState("")
  const [noteSaving,  setNoteSaving]  = useState(false)

  const [chapterNoteOpen,   setChapterNoteOpen]   = useState(false)
  const [chapterNoteText,   setChapterNoteText]   = useState("")
  const [chapterNoteSaving, setChapterNoteSaving] = useState(false)

  const [chapters, setChapters] = useState<Record<string, Verse[]>>({})
  const [errors,   setErrors]   = useState<Record<string, Exclude<ApiError, null>>>({})
  const inflight = useRef(new Map<string, Promise<void>>())
  const [showBookModal,    setShowBookModal]    = useState(false)
  const [showChapterModal, setShowChapterModal] = useState(false)
  const [focusMode, setFocusMode] = useState(false)
  const [selectedVerses, setSelectedVerses] = useState<Set<number>>(new Set())
  const [copied, setCopied] = useState(false)

  const [compareOpen,     setCompareOpen]     = useState(false)
  const [compareVerseNum, setCompareVerseNum] = useState<number | null>(null)
  const [compareData,     setCompareData]     = useState<Record<string, string>>({})
  const [compareLoading,  setCompareLoading]  = useState(false)

  const [readChapters,   setReadChapters]   = useState<Set<string>>(new Set())
  const [readSaving,     setReadSaving]     = useState(false)

  const key      = chapterKey(book.id, chapter, version)
  const verses   = chapters[key] ?? NO_VERSES
  const apiError = errors[key] ?? null
  const loading  = !chapters[key] && !apiError

  // ── Side effects ────────────────────────────────────────────────────────────

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return
      if (compareOpen)             { setCompareOpen(false);       return }
      if (chapterNoteOpen)         { setChapterNoteOpen(false);   return }
      if (noteVerse !== null)      { setNoteVerse(null);          return }
      if (selectedVerses.size > 0) { setSelectedVerses(new Set()); return }
      if (showChapterModal)        { setShowChapterModal(false);  return }
      if (showBookModal)           { setShowBookModal(false);     return }
      if (focusMode)                 setFocusMode(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [focusMode, chapterNoteOpen, noteVerse, selectedVerses, showChapterModal, showBookModal, compareOpen])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return
      if ((e.target as HTMLElement)?.isContentEditable) return
      if (showBookModal || showChapterModal || noteVerse !== null || chapterNoteOpen || compareOpen) return
      if (e.key === "j") goChapter(1)
      if (e.key === "k") goChapter(-1)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showBookModal, showChapterModal, noteVerse, chapterNoteOpen, compareOpen, book, chapter])

  useEffect(() => {
    try {
      localStorage.setItem("selah-bible-pos", JSON.stringify({ bookId: book.id, chapter, version }))
      window.dispatchEvent(new CustomEvent("selah-bible-pos"))
      const url = new URL(window.location.href)
      if (url.pathname.startsWith("/biblia")) {
        url.searchParams.set("book", book.id)
        url.searchParams.set("chapter", String(chapter))
        url.searchParams.set("version", version)
        url.searchParams.delete("verse")
        window.history.replaceState(null, "", `${url.pathname}${url.search}`)
      }
    } catch { /* ignore */ }
    const t = setTimeout(() => {
      fetch("/api/biblia/last-read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookId: book.id, chapter, version }),
      }).catch(() => {})
    }, 1500)
    return () => clearTimeout(t)
  }, [book, chapter, version])

  useEffect(() => {
    try { localStorage.setItem("selah-bible-font", fontSize) } catch { /* ignore */ }
  }, [fontSize])


  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(""), 4000)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    let active = true
    fetch(`/api/biblia/highlights?book=${book.id}&chapter=${chapter}&version=${version}`)
      .then(getOk)
      .then((data: { verseStart: number; verseEnd: number; color: string }[]) => {
        if (!active) return
        const map: Record<string, string> = {}
        for (const h of data)
          for (let v = h.verseStart; v <= h.verseEnd; v++)
            map[`${book.id}-${chapter}-${v}`] = h.color
        setHighlighted(prev => replaceChapter(prev, `${book.id}-${chapter}-`, map))
      })
      .catch(() => {})
    return () => { active = false }
  }, [book, chapter, version])

  // Os pontos da régua de capítulos. Relê depois de cada grifo salvo.
  useEffect(() => {
    let active = true
    fetch(`/api/biblia/highlights?book=${book.id}&version=${version}`)
      .then(getOk)
      .then((data: { chapter: number; color: string }[]) => {
        if (active) setChapterInks(Object.fromEntries(data.map(h => [h.chapter, h.color])))
      })
      .catch(() => {})
    return () => { active = false }
  }, [book.id, version, inkSaves])

  useEffect(() => {
    let active = true
    fetch(`/api/biblia/bookmarks?book=${book.id}&chapter=${chapter}&version=${version}`)
      .then(getOk)
      .then((data: { verse: number | null }[]) => {
        if (!active) return
        const map: Record<string, boolean> = {}
        for (const b of data) if (b.verse != null) map[`${book.id}-${chapter}-${b.verse}`] = true
        setBookmarked(prev => replaceChapter(prev, `${book.id}-${chapter}-`, map))
      })
      .catch(() => {})
    return () => { active = false }
  }, [book, chapter, version])

  useEffect(() => {
    let active = true
    fetch(`/api/biblia/notes?book=${book.id}&chapter=${chapter}&version=${version}`)
      .then(getOk)
      .then((data: { id: string; verse: number; text: string }[]) => {
        if (!active) return
        const map: Record<string, { id: string; text: string }> = {}
        for (const n of data) map[`${book.id}-${chapter}-${n.verse}`] = { id: n.id, text: n.text }
        setVerseNotes(prev => replaceChapter(prev, `${book.id}-${chapter}-`, map))
      })
      .catch(() => {})
    return () => { active = false }
  }, [book, chapter, version])

  useEffect(() => {
    let active = true
    fetch(`/api/biblia/read?book=${book.id}`)
      .then(getOk)
      .then((data: { book: string; chapter: number }[]) => {
        if (!active) return
        setReadChapters(new Set(data.map(r => `${r.book}-${r.chapter}`)))
      })
      .catch(() => {})
    return () => { active = false }
  }, [book.id])

  // ── Handlers ────────────────────────────────────────────────────────────────

  function haptic(duration = 10) {
    try { navigator.vibrate?.(duration) } catch { /* ignore */ }
  }

  async function toggleRead() {
    const readKey = `${book.id}-${chapter}`
    const wasRead = readChapters.has(readKey)
    const mark = (read: boolean) => setReadChapters(prev => {
      const n = new Set(prev)
      if (read) n.add(readKey); else n.delete(readKey)
      return n
    })
    haptic(wasRead ? 10 : 30)
    setReadSaving(true)
    mark(!wasRead)
    try {
      await send("/api/biblia/read", wasRead ? "DELETE" : "POST", { book: book.id, chapter })
    } catch {
      mark(wasRead)
      setToast("Não deu para salvar a leitura. Confira a conexão e tente de novo.")
    } finally { setReadSaving(false) }
  }

  // Cada resposta é guardada sob a chave do próprio capítulo. Assim uma resposta
  // atrasada nunca aparece debaixo do título de outro.
  const loadChapter = useCallback((bookId: string, ch: number, ver: BibleVersion) => {
    const k = chapterKey(bookId, ch, ver)
    const running = inflight.current.get(k)
    if (running) return running
    const job = (async () => {
      try {
        const res  = await fetch(`/api/biblia?book=${bookId}&chapter=${ch}&version=${ver}`)
        const data = await res.json()
        if (!res.ok || data.error) throw new Error(data.error ?? "ERROR")
        const list = sanitizeVerses(data.verses ?? []) as Verse[]
        if (!list.length) throw new Error("ERROR")
        setChapters(prev => ({ ...prev, [k]: list }))
      } catch (e) {
        inflight.current.delete(k)
        setErrors(prev => ({ ...prev, [k]: ERROR_CODES[(e as Error).message] ?? "ERROR" }))
      }
    })()
    inflight.current.set(k, job)
    return job
  }, [])

  const retry = useCallback(() => {
    setErrors(prev => { const n = { ...prev }; delete n[key]; return n })
    void loadChapter(book.id, chapter, version)
  }, [key, book.id, chapter, version, loadChapter])

  // Carrega o capítulo e deixa os vizinhos prontos para a folha virar sem espera.
  useEffect(() => {
    let active = true
    setErrors(prev => { if (!(key in prev)) return prev; const n = { ...prev }; delete n[key]; return n })
    void loadChapter(book.id, chapter, version).then(() => {
      if (!active) return
      for (const delta of [1, -1] as const) {
        const near = stepChapter(book.id, chapter, delta)
        if (near) void loadChapter(near.book.id, near.chapter, version)
      }
    })
    return () => { active = false }
  }, [key, book.id, chapter, version, loadChapter])

  const goTo = useCallback((bookId: string, ch: number) => {
    const next = BOOKS.find(b => b.id === bookId)
    if (!next) return
    if (bookId !== book.id) setChapterInks({})
    setBook(next); setChapter(ch)
    setSelectedVerses(new Set()); setNoteVerse(null); setChapterNoteOpen(false)
  }, [book.id])

  function goChapter(delta: 1 | -1) {
    const next = stepChapter(book.id, chapter, delta)
    if (next) goTo(next.book.id, next.chapter)
  }

  function changeBook(b: typeof BOOKS[0]) { goTo(b.id, 1) }

  // Grifos, marcadores e notas são por versão.
  function changeVersion(v: BibleVersion) {
    if (v === version) return
    setHighlighted({}); setBookmarked({}); setVerseNotes({}); setChapterInks({})
    setSelectedVerses(new Set()); setNoteVerse(null); setChapterNoteOpen(false)
    setVersion(v)
  }

  function openNote(verseNumber: number) {
    const key = `${book.id}-${chapter}-${verseNumber}`
    setNoteText(verseNotes[key]?.text ?? ""); setNoteVerse(verseNumber)
  }

  // verse 0 = nota do capítulo inteiro.
  async function persistNote(verse: number, text: string) {
    const noteKey = `${book.id}-${chapter}-${verse}`
    const existing = verseNotes[noteKey]
    if (!text.trim()) {
      if (!existing) return
      await send("/api/biblia/notes", "DELETE", { id: existing.id })
      setVerseNotes(prev => { const n = { ...prev }; delete n[noteKey]; return n })
      return
    }
    const saved = await send("/api/biblia/notes", "POST", { book: book.id, chapter, verse, version, text })
    setVerseNotes(prev => ({ ...prev, [noteKey]: { id: saved.id, text } }))
  }

  // Se falhar, o painel continua aberto com o texto: ninguém perde o que escreveu.
  async function saveNote(text = noteText) {
    if (noteVerse === null) return
    setNoteSaving(true)
    try { await persistNote(noteVerse, text); setNoteVerse(null) }
    catch { setToast("Não deu para salvar a nota. O texto continua aqui: tente de novo.") }
    finally { setNoteSaving(false) }
  }

  function openChapterNote() {
    setNoteVerse(null)
    setChapterNoteText(verseNotes[`${book.id}-${chapter}-0`]?.text ?? "")
    setChapterNoteOpen(true)
  }

  async function saveChapterNote(text = chapterNoteText) {
    setChapterNoteSaving(true)
    try { await persistNote(0, text); setChapterNoteOpen(false) }
    catch { setToast("Não deu para salvar a nota. O texto continua aqui: tente de novo.") }
    finally { setChapterNoteSaving(false) }
  }

  function selectionRef() {
    const bookName = BOOK_ID_NAMES[book.id] ?? book.name
    const nums = [...selectedVerses].sort((a, b) => a - b)
    if (!nums.length) return ""
    if (nums.length === 1) return `${bookName} ${chapter}:${nums[0]}`
    const contiguous = nums.every((n, i) => i === 0 || n === nums[i - 1] + 1)
    if (contiguous) return `${bookName} ${chapter}:${nums[0]}–${nums[nums.length - 1]}`
    return `${bookName} ${chapter}:${nums.join(", ")}`
  }

  function selectionText() {
    return verses.filter(v => selectedVerses.has(v.number)).sort((a, b) => a.number - b.number).map(v => `${v.number} ${v.text}`).join(" ")
  }

  async function copyVerse() {
    if (!selectedVerses.size) return
    try {
      await navigator.clipboard.writeText(`${selectionText()}\n— ${selectionRef()}`)
      setCopied(true); setTimeout(() => setCopied(false), 2000)
    } catch { setToast("O navegador não deixou copiar. Selecione o texto e copie à mão.") }
  }

  async function shareVerse() {
    if (!selectedVerses.size) return
    const text = verses.filter(v => selectedVerses.has(v.number)).sort((a, b) => a.number - b.number).map(v => v.text).join(" ")
    const ref  = selectionRef()
    if (navigator.share && navigator.canShare) {
      try {
        const blob = await generateVerseImage(text, ref)
        const file = new File([blob], `${ref.replace(/\s/g, "_")}.jpg`, { type: "image/jpeg" })
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: ref })
          setSelectedVerses(new Set()); return
        }
      } catch { /* fall through */ }
    }
    if (navigator.share) await navigator.share({ text: `${text}\n\n— ${ref}\n\nSelah` }).catch(() => {})
    setSelectedVerses(new Set())
  }

  async function downloadVerseImage() {
    if (!selectedVerses.size) return
    const text = verses.filter(v => selectedVerses.has(v.number)).sort((a, b) => a.number - b.number).map(v => v.text).join(" ")
    const ref = selectionRef()
    setSelectedVerses(new Set())
    const image = await generateVerseImage(text, ref).catch(() => null)
    if (!image) { setToast("A imagem não foi criada. Tente de novo."); return }
    const url = URL.createObjectURL(image)
    const a = document.createElement("a")
    a.href = url; a.download = `${ref.replace(/\s/g, "_")}.jpg`; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  async function fetchCompare(verseNum: number) {
    setCompareOpen(true); setCompareVerseNum(verseNum); setCompareLoading(true); setCompareData({})
    try {
      const results = await Promise.all(
        VERSIONS.map(v =>
          fetch(`/api/biblia?book=${book.id}&chapter=${chapter}&version=${v.id}`)
            .then(r => r.json())
            .then(data => {
              const hit = (data.verses ?? []).find((vs: Verse) => vs.number === verseNum)
              return { id: v.id, text: hit ? (sanitizeVerses([hit])[0]?.text ?? "") : "" }
            })
            .catch(() => ({ id: v.id, text: "" }))
        )
      )
      const map: Record<string, string> = {}
      for (const r of results) map[r.id] = r.text
      setCompareData(map)
    } finally { setCompareLoading(false) }
  }

  const toggleVerse = useCallback((verse: number) => {
    setSelectedVerses(prev => {
      const n = new Set(prev)
      if (!n.delete(verse)) n.add(verse)
      return n
    })
  }, [])

  // Uma gravação por vez, na ordem dos toques: grifar e tirar logo em seguida
  // não pode chegar trocado ao servidor.
  const saves = useRef<Promise<unknown>>(Promise.resolve())
  function sendInOrder(...request: Parameters<typeof send>) {
    const run = saves.current.then(() => send(...request))
    saves.current = run.catch(() => {})
    return run
  }

  // color null = tirar o grifo.
  async function paintSelection(color: string | null) {
    const nums = [...selectedVerses].sort((a, b) => a - b)
    const at = (vn: number) => `${book.id}-${chapter}-${vn}`
    const put = (vn: number, value: string | undefined) => setHighlighted(prev => {
      const n = { ...prev }
      if (value) n[at(vn)] = value; else delete n[at(vn)]
      return n
    })
    const erase = color === null || nums.every(vn => highlighted[at(vn)] === color)
    setSelectedVerses(new Set())
    const results = await Promise.all(nums.map(async vn => {
      const old = highlighted[at(vn)]
      if (erase && !old) return true
      put(vn, erase ? undefined : color)
      try {
        if (erase) await sendInOrder("/api/biblia/highlights", "DELETE", { book: book.id, chapter, verse: vn, version })
        else await sendInOrder("/api/biblia/highlights", "POST", { book: book.id, chapter, verseStart: vn, verseEnd: vn, version, color })
        return true
      } catch { put(vn, old); return false }
    }))
    setInkSaves(n => n + 1)
    if (results.includes(false)) setToast("Não deu para salvar o grifo. Confira a conexão e tente de novo.")
  }

  async function toggleBookmark(verse: number) {
    const markKey = `${book.id}-${chapter}-${verse}`
    const marked = !!bookmarked[markKey]
    const put = (value: boolean) => setBookmarked(prev => ({ ...prev, [markKey]: value }))
    put(!marked)
    try {
      await sendInOrder("/api/biblia/bookmarks", marked ? "DELETE" : "POST", { book: book.id, chapter, verse, version })
    } catch {
      put(marked)
      setToast("Não deu para salvar o marcador. Confira a conexão e tente de novo.")
    }
  }

  return {
    // posição e texto
    book, chapter, version, chapters, verses, loading, apiError, errors,
    landingVerse: pos0?.verse ?? null,
    goTo, goChapter, changeBook, changeVersion, retry,
    // aparência
    fontSize, setFontSize, focusMode, setFocusMode,
    // marcações
    highlighted, chapterInks, bookmarked, verseNotes, selectedVerses, setSelectedVerses,
    toggleVerse, paintSelection, toggleBookmark,
    selectionRef, copied, copyVerse, shareVerse, downloadVerseImage,
    // notas
    noteVerse, setNoteVerse, noteText, setNoteText, noteSaving, openNote, saveNote,
    chapterNoteOpen, setChapterNoteOpen, chapterNoteText, setChapterNoteText,
    chapterNoteSaving, openChapterNote, saveChapterNote,
    // comparar
    compareOpen, setCompareOpen, compareVerseNum, compareData, compareLoading, fetchCompare,
    // leitura concluída
    readChapters, readSaving, toggleRead,
    // seletores
    tab, setTab, filter, setFilter,
    showBookModal, setShowBookModal, showChapterModal, setShowChapterModal,
    overlayOpen: showBookModal || showChapterModal || noteVerse !== null || chapterNoteOpen || compareOpen,
    filteredBooks: BOOKS.filter(b => b.name.toLowerCase().includes(filter.trim().toLowerCase())),
    toast,
  }
}

export type BiblePageState = ReturnType<typeof useBiblePage>

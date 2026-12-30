import { BOOKS } from "@/lib/reading-plan"

export const VERSIONS = [
  { id: "nvi", label: "NVI", desc: "Nova Versão Internacional" },
  { id: "naa", label: "NAA", desc: "Nova Almeida Atualizada" },
  { id: "nvt", label: "NVT", desc: "Nova Versão Transformadora" },
  { id: "a21", label: "A21", desc: "Almeida Século 21" },
] as const

export type BibleVersion = (typeof VERSIONS)[number]["id"]
export const VERSION_IDS: readonly BibleVersion[] = VERSIONS.map(v => v.id)

export const HL_COLORS = [
  { id: "yellow", style: "#f7c948", name: "Amarelo" },
  { id: "green",  style: "#5fe0a8", name: "Verde" },
  { id: "blue",   style: "#8db4ff", name: "Azul" },
  { id: "red",    style: "#ff8dbb", name: "Rosa" },
  { id: "purple", style: "#b9b6ec", name: "Lilás" },
] as const

export const BOOK_MAP = Object.fromEntries(BOOKS.map(b => [b.id, b]))

export interface Verse { number: number; text: string; endNumber?: number; heading?: string }
export type FontSize = "sm" | "md" | "lg"
export type ApiError = "ERROR" | "AUTH_REQUIRED" | "RATE_LIMIT" | "NOT_LICENSED" | "OFFLINE" | null

/** Identidade do texto de um capítulo numa versão. */
export function chapterKey(bookId: string, chapter: number, version: string) {
  return `${bookId}-${chapter}-${version}`
}

/** Capítulo vizinho, atravessando de um livro para o outro. null nas pontas da Bíblia. */
export function stepChapter(bookId: string, chapter: number, delta: 1 | -1) {
  const index = BOOKS.findIndex(b => b.id === bookId)
  if (index < 0) return null
  const next = chapter + delta
  if (next >= 1 && next <= BOOKS[index].chapters) return { book: BOOKS[index], chapter: next }
  const book = BOOKS[index + delta]
  if (!book) return null
  return { book, chapter: delta === 1 ? 1 : book.chapters }
}

/** Posição na ordem da Bíblia, para saber para que lado a folha vira. */
export function chapterOrder(bookId: string, chapter: number) {
  return BOOKS.findIndex(b => b.id === bookId) * 1000 + chapter
}

export function isChapterOf(bookId: string, chapter: number) {
  const book = BOOKS.find(b => b.id === bookId)
  return !!book && Number.isInteger(chapter) && chapter >= 1 && chapter <= book.chapters
}

export function readUrlPos() {
  try {
    if (typeof window === "undefined") return null
    const q = new URLSearchParams(window.location.search)
    const book = BOOKS.find(b => b.id === q.get("book"))
    if (!book) return null
    const rawChapter = Number(q.get("chapter"))
    const chapter = Number.isFinite(rawChapter) && rawChapter >= 1
      ? Math.min(book.chapters, Math.floor(rawChapter))
      : 1
    const rawVersion = q.get("version") ?? ""
    const version: BibleVersion = VERSION_IDS.includes(rawVersion as BibleVersion)
      ? rawVersion as BibleVersion
      : "nvi"
    const rawVerse = Number(q.get("verse"))
    const verse = Number.isInteger(rawVerse) && rawVerse >= 1 ? rawVerse : null
    return { book, chapter, version, verse }
  } catch {
    return null
  }
}

export function readSavedPos() {
  try {
    if (typeof window === "undefined") return null
    const raw = localStorage.getItem("selah-bible-pos")
    if (!raw) return null
    const p = JSON.parse(raw)
    const book = BOOKS.find(b => b.id === p.bookId) ?? null
    if (!book) return null
    const chapter = isChapterOf(book.id, p.chapter) ? p.chapter as number : 1
    const version: BibleVersion = VERSION_IDS.includes(p.version) ? p.version : "nvi"
    return { book, chapter, version, verse: null }
  } catch { return null }
}

export function readSavedFont(): FontSize {
  try {
    if (typeof window === "undefined") return "md"
    const s = localStorage.getItem("selah-bible-font")
    return s === "sm" || s === "lg" ? s : "md"
  } catch { return "md" }
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(" ")) {
    const test = line ? `${line} ${word}` : word
    if (line && ctx.measureText(test).width > maxWidth) { lines.push(line); line = word }
    else line = test
  }
  return [...lines, line]
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`imagem não carregou: ${src}`))
    img.src = src
  })
}

/** Imagem 4:5 para compartilhar: a foto de fundo escolhida, o versículo grande e a referência. */
export async function generateVerseImage(verseText: string, verseRef: string): Promise<Blob> {
  const W = 1080, H = 1350, left = 88, width = W - left * 2, room = 840, base = H - 210
  const canvas = document.createElement("canvas")
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext("2d")!
  ctx.fillStyle = "#0c0a14"
  ctx.fillRect(0, 0, W, H)
  // Sem a foto (offline), o fundo escuro ainda entrega uma imagem legível.
  // Lê do CSS o mesmo arquivo que já está atrás do livro (e no cache do aparelho).
  const sky = getComputedStyle(document.documentElement).getPropertyValue("--sky-m").match(/url\(["']?([^"')]+)/)?.[1]
  const photo = sky ? await loadImage(sky).catch(() => null) : null
  if (photo) {
    const scale = Math.max(W / photo.width, H / photo.height)
    const w = photo.width * scale, h = photo.height * scale
    ctx.drawImage(photo, (W - w) / 2, (H - h) / 2, w, h)
  }
  const veil = ctx.createLinearGradient(0, 0, 0, H)
  veil.addColorStop(0, "rgba(10, 8, 22, 0.22)")
  veil.addColorStop(0.3, "rgba(10, 8, 22, 0.5)")
  veil.addColorStop(1, "rgba(10, 8, 22, 0.86)")
  ctx.fillStyle = veil
  ctx.fillRect(0, 0, W, H)

  // A maior letra em que o trecho ainda cabe.
  const family = getComputedStyle(document.body).fontFamily
  let size = 84
  let lines: string[] = []
  for (; size >= 26; size -= 2) {
    ctx.font = `600 ${size}px ${family}`
    ctx.letterSpacing = `${-size * 0.032}px`
    lines = wrapLines(ctx, verseText, width)
    if (lines.length * size * 1.2 <= room) break
  }
  ctx.fillStyle = "#fff"
  ctx.textBaseline = "alphabetic"
  lines.forEach((l, i) => ctx.fillText(l, left, base - (lines.length - 1 - i) * size * 1.2))

  ctx.letterSpacing = "-0.6px"
  ctx.font = `600 38px ${family}`
  ctx.fillText(verseRef, left, H - 96)
  ctx.textAlign = "right"
  ctx.font = `700 38px ${family}`
  ctx.fillText("Selah", W - left, H - 96)
  return new Promise((resolve, reject) =>
    canvas.toBlob(b => (b ? resolve(b) : reject(new Error("imagem vazia"))), "image/jpeg", 0.92))
}

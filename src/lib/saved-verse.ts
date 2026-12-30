// Onde a pessoa parou, por aparelho. A página muda com o tamanho da tela e da
// letra; o versículo não.
const KEY = "selah-bible-verse"

export interface SavedVerse {
  bookId: string
  chapter: number
  version: string
  verse: number
}

export function readSavedVerse(): SavedVerse | null {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? "null")
    if (p?.bookId && p?.chapter && p?.verse) return p
  } catch { /* ignore */ }
  return null
}

export function saveVerse(verse: SavedVerse) {
  try { localStorage.setItem(KEY, JSON.stringify(verse)) } catch { /* ignore */ }
}

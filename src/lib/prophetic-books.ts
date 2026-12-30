/** Capítulos proféticos que aceitam estudo: a página lista estes e a API só grava estes. */
export const PROPHETIC_BOOKS = [
  { book: "Isaías", chapters: [6, 7, 9, 11, 13, 14, 24, 25, 26, 27, 34, 35, 40, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 60, 61, 62, 63, 64, 65, 66] },
  { book: "Jeremias", chapters: [23, 25, 30, 31, 32, 33, 46, 47, 48, 49, 50, 51] },
  { book: "Ezequiel", chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48] },
  { book: "Daniel", chapters: [2, 7, 8, 9, 10, 11, 12] },
  { book: "Oséias", chapters: [1, 2, 3, 6, 14] },
  { book: "Joel", chapters: [1, 2, 3] },
  { book: "Amós", chapters: [5, 9] },
  { book: "Miquéias", chapters: [4, 5, 7] },
  { book: "Zacarias", chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] },
  { book: "Malaquias", chapters: [3, 4] },
  { book: "Mateus", chapters: [24, 25] },
  { book: "Marcos", chapters: [13] },
  { book: "Lucas", chapters: [17, 21] },
  { book: "João", chapters: [14, 15, 16] },
  { book: "Atos", chapters: [2] },
  { book: "Romanos", chapters: [8, 9, 10, 11] },
  { book: "1 Coríntios", chapters: [15] },
  { book: "1 Tessalonicenses", chapters: [4, 5] },
  { book: "2 Tessalonicenses", chapters: [1, 2] },
  { book: "2 Pedro", chapters: [3] },
  { book: "Apocalipse", chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22] },
]

export function isProphetic(book: string, chapter: number) {
  return PROPHETIC_BOOKS.some(b => b.book === book && b.chapters.includes(chapter))
}

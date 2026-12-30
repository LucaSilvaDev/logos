// Fonte única de verdade para categorias literárias dos 66 livros da Bíblia.
// Usada na página de Leitura (/biblia) e de Estudo (/estudo).

export const BOOK_CATEGORIES: Record<string, { color: string; accent: string; label: string; desc: string }> = {
  law:              { color: "#17191c", accent: "#D9D0C7", label: "Pentateuco",   desc: "Criação do mundo, chamado dos patriarcas e as leis fundamentais dadas a Israel por Moisés." },
  history_at:       { color: "#17191c", accent: "#67AEEA", label: "História",           desc: "Conquista da terra prometida, período dos juízes e a história da monarquia de Israel e Judá." },
  poetry:           { color: "#17191c", accent: "#E07A5F", label: "Poesia e sabedoria", desc: "Adoração, filosofia e sabedoria prática, de Jó ao Cântico dos Cânticos." },
  major_prophets:   { color: "#17191c", accent: "#EA6B72", label: "Profetas maiores",   desc: "Profecias extensas de Isaías a Daniel: julgamento, esperança e promessas messiânicas." },
  minor_prophets:   { color: "#17191c", accent: "#EF8B68", label: "Profetas menores",   desc: "Doze livros mais curtos, de Oséias a Malaquias, com mensagens de juízo e restauração." },
  gospels:          { color: "#17191c", accent: "#F3C85E", label: "Evangelhos",         desc: "A vida, morte e ressurreição de Jesus Cristo narrada por quatro perspectivas distintas." },
  history_nt:       { color: "#17191c", accent: "#84DCC1", label: "História da igreja",    desc: "O nascimento da Igreja primitiva e as viagens missionárias narradas em Atos." },
  paul_letters:     { color: "#17191c", accent: "#D86ACB", label: "Cartas de Paulo",    desc: "Ensino doutrinário e prático enviado por Paulo às igrejas do Mediterrâneo." },
  pastoral_letters: { color: "#17191c", accent: "#78CDF6", label: "Cartas pastorais",   desc: "Orientação sobre liderança, ordem eclesiástica e sã doutrina nas igrejas locais." },
  general_letters:  { color: "#17191c", accent: "#B7B5EE", label: "Cartas gerais",      desc: "Cartas apostólicas sobre fé viva, perseverança e combate ao erro doutrinário." },
  prophecy:         { color: "#17191c", accent: "#EA6B72", label: "Profecia",           desc: "Apocalipse: visões do fim dos tempos, juízo final e a vitória definitiva de Cristo." },
}

export const AT_GROUPS = [
  { category: "law",            label: "Pentateuco",   ids: ["GEN","EXO","LEV","NUM","DEU"] },
  { category: "history_at",     label: "História",           ids: ["JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","EST"] },
  { category: "poetry",         label: "Poesia e sabedoria", ids: ["JOB","PSA","PRO","ECC","SNG"] },
  { category: "major_prophets", label: "Profetas maiores",   ids: ["ISA","JER","LAM","EZK","DAN"] },
  { category: "minor_prophets", label: "Profetas menores",   ids: ["HOS","JOL","AMO","OBA","JON","MIC","NAH","HAB","ZEP","HAG","ZEC","MAL"] },
]

export const NT_GROUPS = [
  { category: "gospels",          label: "Evangelhos",        ids: ["MAT","MRK","LUK","JHN"] },
  { category: "history_nt",       label: "História da igreja",   ids: ["ACT"] },
  { category: "paul_letters",     label: "Cartas de Paulo",   ids: ["ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH"] },
  { category: "pastoral_letters", label: "Cartas pastorais",  ids: ["1TI","2TI","TIT","PHM"] },
  { category: "general_letters",  label: "Cartas gerais",     ids: ["HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD"] },
  { category: "prophecy",         label: "Profecia",          ids: ["REV"] },
]

export function getBookCategory(bookId: string) {
  return [...AT_GROUPS, ...NT_GROUPS].find(g => g.ids.includes(bookId)) ?? null
}

// Gera todos os ícones e telas de abertura a partir de um desenho só: node scripts/raster-icons.mjs
import { mkdirSync, writeFileSync } from "node:fs"
import sharp from "sharp"

const INK = "#0c0a14"

/** A gota acesa do dock com as duas barras da pausa. `r` é o raio da gota numa tela de 512. */
function mark(r, { corner = 0, background = true } = {}) {
  const k = r / 150
  const bar = x => `<rect x="${256 + x * k}" y="${256 - 66 * k}" width="${34 * k}" height="${132 * k}" rx="${17 * k}" fill="#17121f"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="ink" x2="0" y2="1"><stop stop-color="#1b1627"/><stop offset="1" stop-color="${INK}"/></linearGradient>
    <radialGradient id="bead" cx=".36" cy=".22" r=".95"><stop stop-color="#ffa477"/><stop offset=".55" stop-color="#f06a35"/><stop offset="1" stop-color="#d9531f"/></radialGradient>
  </defs>
  ${background ? `<rect width="512" height="512" rx="${corner}" fill="url(#ink)"/>` : ""}
  <circle cx="256" cy="256" r="${r}" fill="url(#bead)"/>
  ${bar(-49)}${bar(15)}
</svg>
`
}

const png = (svg, size) => sharp(Buffer.from(svg), { density: 300 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer()
const save = (out, data) => { writeFileSync(out, data); console.log(out, data.length) }

save("public/icon.svg", mark(172, { corner: 116 }))
save("public/favicon-32.png", await png(mark(196, { corner: 116 }), 32))
save("public/apple-touch-icon.png", await png(mark(158), 180))
save("public/icon-192.png", await png(mark(172, { corner: 116 }), 192))
save("public/icon-512.png", await png(mark(172, { corner: 116 }), 512))
save("public/icon-maskable-192.png", await png(mark(136), 192))
save("public/icon-maskable-512.png", await png(mark(136), 512))
save("src/app/icon.png", await png(mark(196, { corner: 116 }), 48))

// .ico com um PNG de 48px dentro
const ico = await png(mark(196, { corner: 116 }), 48)
const head = Buffer.alloc(22)
head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4)
head.writeUInt8(48, 6); head.writeUInt8(48, 7)
head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12)
head.writeUInt32LE(ico.length, 14); head.writeUInt32LE(22, 18)
save("src/app/favicon.ico", Buffer.concat([head, ico]))

// Tela de abertura: tinta lisa com a gota no centro
async function splash(out, width, height, bead) {
  const drop = await png(mark(250, { background: false }), bead)
  save(out, await sharp({ create: { width, height, channels: 3, background: INK } })
    .composite([{ input: drop, gravity: "centre" }]).png({ palette: true, quality: 90 }).toBuffer())
}
mkdirSync("public/splash", { recursive: true })
for (const [w, h] of [[1290, 2796], [1179, 2556], [1170, 2532], [750, 1334], [1242, 2208], [1284, 2778], [2048, 2732], [1640, 2360]]) {
  await splash(`public/splash/splash-${w}x${h}.png`, w, h, Math.round(w * 0.24))
}

const IOS = "ios/App/App/Assets.xcassets"
save(`${IOS}/AppIcon.appiconset/AppIcon-512@2x.png`, await sharp(await png(mark(158), 1024)).flatten({ background: INK }).png().toBuffer())
for (const name of ["", "-1", "-2"]) await splash(`${IOS}/Splash.imageset/splash-2732x2732${name}.png`, 2732, 2732, 420)

import { describe, expect, it } from "vitest"
import { sanitizePlainText, sanitizeRichText } from "./sanitize"

describe("sanitizePlainText", () => {
  it("tira as tags e guarda o texto", () => {
    expect(sanitizePlainText("<b>Romanos</b> 8")).toBe("Romanos 8")
  })
  it("não deixa passar script", () => {
    expect(sanitizePlainText('Paz<script>alert(1)</script><img src=x onerror="alert(1)">')).not.toMatch(/script|onerror|alert/)
  })
  it("não estraga acento, & nem aspas de um título comum", () => {
    expect(sanitizePlainText('Lei & graça: "não temas"')).toBe('Lei & graça: "não temas"')
  })
})

describe("sanitizeRichText", () => {
  it("mantém a formatação do editor", () => {
    const html = "<h2>Título</h2><p>Li <strong>devagar</strong> e <em>orei</em>.</p><ul><li><p>Um</p></li></ul><blockquote><p>Luz</p></blockquote>"
    expect(sanitizeRichText(html)).toBe(html)
  })
  it("tira script, evento e link javascript:", () => {
    const out = sanitizeRichText('<p onclick="x()">Oi<script>alert(1)</script> <a href="javascript:alert(1)">aqui</a></p>')
    expect(out).not.toMatch(/onclick|script|alert/)
    expect(out).toContain("Oi")
  })
})

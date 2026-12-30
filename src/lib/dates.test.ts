import { describe, expect, it } from "vitest"
import { dayNumber, greeting, longDay, nearDay, shortDay, shortDayYear } from "./dates"

// 22h30 de 29/12 em Brasília já é 01h30 de 30/12 em UTC.
const night = new Date("2026-12-30T01:30:00Z")

describe("datas no fuso de Brasília", () => {
  it("não adianta o dia à noite", () => {
    expect(shortDay(night)).toBe("29 dez")
    expect(shortDayYear(night)).toBe("29 dez 2026")
    expect(longDay(night)).toBe("29 de dezembro de 2026")
  })

  it("vira o dia à meia-noite de Brasília", () => {
    const before = dayNumber(new Date("2026-12-30T02:59:00Z"))
    const after = dayNumber(new Date("2026-12-30T03:00:00Z"))
    expect(after - before).toBe(1)
  })

  it("chama os dias próximos pelo nome", () => {
    expect(nearDay(new Date("2026-12-29T12:00:00Z"), night)).toBe("Hoje")
    expect(nearDay(new Date("2026-12-29T02:00:00Z"), night)).toBe("Ontem")
    expect(nearDay(new Date("2026-12-20T12:00:00Z"), night)).toBe("20 dez")
  })

  it("cumprimenta pela hora de quem lê", () => {
    expect(greeting(night)).toBe("Boa noite")
    expect(greeting(new Date("2026-12-30T10:00:00Z"))).toBe("Bom dia")
    expect(greeting(new Date("2026-12-30T17:00:00Z"))).toBe("Boa tarde")
    expect(greeting(new Date("2026-12-30T03:10:00Z"))).toBe("Boa noite")
  })
})

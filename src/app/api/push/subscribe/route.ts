import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { z } from "zod"

const subscriptionSchema = z.object({
  endpoint: z.string().url().max(2000).startsWith("https://"),
  keys: z.object({ p256dh: z.string().min(1).max(300), auth: z.string().min(1).max(300) }),
})

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const parsed = subscriptionSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Invalid subscription" }, { status: 400 })
  const { endpoint, keys } = parsed.data

  // Num aparelho compartilhado o navegador devolve o mesmo endpoint. Só vale
  // passar para a conta atual quem apresenta também as chaves do aparelho.
  const existing = await db.pushSub.findUnique({ where: { endpoint } })
  if (existing && existing.userId !== session.user.id && existing.auth !== keys.auth) {
    return NextResponse.json({ error: "Endpoint already registered" }, { status: 409 })
  }

  await db.pushSub.upsert({
    where:  { endpoint },
    create: { userId: session.user.id, endpoint, p256dh: keys.p256dh, auth: keys.auth },
    update: { userId: session.user.id, p256dh: keys.p256dh, auth: keys.auth },
  })

  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { endpoint } = (await req.json().catch(() => null)) ?? {}
  await db.pushSub.deleteMany({ where: { endpoint, userId: session.user.id } })
  return NextResponse.json({ ok: true })
}

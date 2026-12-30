import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { findUserByEmail } from "@/lib/find-user"
import { Resend } from "resend"
import { z } from "zod"
import crypto from "crypto"

const schema = z.object({
  email: z.string().email().max(254),
})

export async function POST(req: Request) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ ok: true })

  const user = await findUserByEmail(parsed.data.email)
  // Não revela se o email existe ou não (segurança)
  if (!user || !user.password) {
    return NextResponse.json({ ok: true })
  }

  const { email } = user
  const token = crypto.randomBytes(32).toString("hex")
  const expires = new Date(Date.now() + 1000 * 60 * 60) // 1 hora

  await db.verificationToken.upsert({
    where: { identifier_token: { identifier: email, token } },
    create: { identifier: email, token, expires },
    update: { token, expires },
  })

  const baseUrl = process.env.NEXTAUTH_URL ?? "https://logos-flame-tau.vercel.app"
  const link = `${baseUrl}/redefinir-senha?token=${token}&email=${encodeURIComponent(email)}`

  await resend.emails.send({
    from: "Selah <noreply@resend.dev>",
    to: email,
    subject: "Crie uma nova senha no Selah",
    html: `
      <div style="font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#1d1a26">
        <h1 style="margin:0 0 12px;font-size:30px;line-height:1.1;letter-spacing:-1px">Crie uma nova senha</h1>
        <p style="margin:0 0 24px;font-size:16px;line-height:1.5;color:#645f70">
          Alguém pediu para trocar a senha da sua conta no Selah. O botão funciona por 1 hora.
        </p>
        <a href="${link}" style="display:inline-block;padding:16px 30px;border-radius:30px;background:#17121f;color:#fff;font-size:16px;font-weight:600;text-decoration:none">
          Criar nova senha
        </a>
        <p style="margin:28px 0 0;font-size:14px;line-height:1.5;color:#645f70">
          Se não foi você, ignore este e-mail: a senha atual continua valendo.
        </p>
      </div>
    `,
  })

  return NextResponse.json({ ok: true })
}

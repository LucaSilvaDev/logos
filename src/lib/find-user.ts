import { db } from "@/lib/db"

/** Até junho de 2026 o cadastro guardava o e-mail como foi digitado. Quem tem
 *  maiúsculas no banco só é encontrado pelo texto original. */
export async function findUserByEmail(typed: string) {
  const email = typed.trim()
  return (
    (await db.user.findUnique({ where: { email: email.toLowerCase() } })) ??
    (await db.user.findUnique({ where: { email } }))
  )
}

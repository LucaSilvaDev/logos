import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { PerfilClient } from "./PerfilClient"

export default async function PerfilPage() {
  const session = await auth()
  const profile = await db.userProfile.findUnique({
    where: { userId: session!.user!.id! },
    select: { dailyReminderTime: true },
  })
  return <PerfilClient userName={session!.user!.name} userEmail={session!.user!.email} reminder={profile?.dailyReminderTime ?? null} />
}

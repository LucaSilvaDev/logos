import { notFound } from "next/navigation"
import { DevotionalForm } from "@/components/editor/DevotionalForm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"

export default async function EditarDevocionalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await auth()
  const page = await db.devotional.findFirst({
    where: { id, userId: session!.user!.id! },
    select: { id: true, title: true, bibleRef: true, tags: true, content: true },
  })
  if (!page) notFound()
  return <DevotionalForm draft={{ ...page, bibleRef: page.bibleRef ?? "", tags: page.tags ?? "" }} />
}

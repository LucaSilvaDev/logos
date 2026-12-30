import { DevotionalForm } from "@/components/editor/DevotionalForm"

export default function NovoDevocionalPage() {
  return <DevotionalForm draft={{ title: "", bibleRef: "", tags: "", content: "" }} />
}

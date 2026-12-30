"use client"

import { useEditorState, type Editor } from "@tiptap/react"
import { Bold, Highlighter, Italic, List, ListOrdered, Quote } from "lucide-react"
import { cn } from "@/lib/utils"

const ACTIONS = [
  { key: "bold",        label: "Negrito",        icon: Bold,        run: (e: Editor) => e.chain().focus().toggleBold().run() },
  { key: "italic",      label: "Itálico",        icon: Italic,      run: (e: Editor) => e.chain().focus().toggleItalic().run() },
  { key: "blockquote",  label: "Citação",        icon: Quote,       run: (e: Editor) => e.chain().focus().toggleBlockquote().run() },
  { key: "bulletList",  label: "Lista",          icon: List,        run: (e: Editor) => e.chain().focus().toggleBulletList().run() },
  { key: "orderedList", label: "Lista numerada", icon: ListOrdered, run: (e: Editor) => e.chain().focus().toggleOrderedList().run() },
  { key: "highlight",   label: "Grifar",         icon: Highlighter, run: (e: Editor) => e.chain().focus().toggleHighlight().run() },
]

export function EditorToolbar({ editor }: { editor: Editor | null }) {
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ACTIONS.filter(a => editor?.isActive(a.key)).map(a => a.key).join(),
  }) ?? ""

  return (
    <div role="toolbar" aria-label="Formatação" className="flex flex-wrap gap-1 border-b border-edge px-3 py-2.5 sm:px-6">
      {ACTIONS.map(({ key, label, icon: Icon, run }) => {
        const on = active.split(",").includes(key)
        return (
          <button
            key={key} type="button" title={label} aria-label={label} aria-pressed={on} disabled={!editor}
            onClick={() => editor && run(editor)}
            className={cn("grid h-11 w-11 place-items-center rounded-full", on ? "bg-field text-strong" : "text-soft hover:text-strong")}
          >
            <Icon className="h-5 w-5" aria-hidden />
          </button>
        )
      })}
    </div>
  )
}

"use client"

import { useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Placeholder from "@tiptap/extension-placeholder"
import Highlight from "@tiptap/extension-highlight"
import Typography from "@tiptap/extension-typography"

interface UseRichEditorOptions {
  placeholder: string
  /** HTML já salvo, na edição. */
  content?: string
  /** Include the Link extension (devocional notes allow links; study notes don't). */
  link?: boolean
}

export function useRichEditor({ placeholder, link = false, content = "" }: UseRichEditorOptions) {
  return useEditor({
    immediatelyRender: false,
    content,
    extensions: [
      StarterKit.configure({ link: link && { openOnClick: false } }),
      Placeholder.configure({ placeholder }),
      Highlight.configure({ multicolor: false }),
      Typography,
    ],
    editorProps: { attributes: { class: "tiptap min-h-80 focus:outline-none", "aria-label": "Texto" } },
  })
}

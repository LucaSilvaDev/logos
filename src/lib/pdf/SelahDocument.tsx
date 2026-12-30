import React from "react"
import {
  Document, Page, Text, View, StyleSheet,
} from "@react-pdf/renderer"
import { htmlToNodes } from "./html-to-nodes"
import type { PdfNode, PdfSegment } from "./html-to-nodes"

// Página branca com a letra sem serifa que já vem no PDF: nada para baixar na hora de gerar.
const INK = "#1d1a26"
const SOFT = "#645f70"
const MARK = "#c2410c"
const BOLD = "Helvetica-Bold"
// lineHeight só usa o fontSize do próprio estilo; sem ele, a conta sai sobre 18.
const TEXT = 11.5

const s = StyleSheet.create({
  page: { paddingTop: 58, paddingBottom: 74, paddingHorizontal: 62, fontFamily: "Helvetica", fontSize: TEXT, color: INK },
  title: { fontFamily: BOLD, fontSize: 30, lineHeight: 1.12, letterSpacing: -0.9, marginBottom: 12 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 14, marginBottom: 30, fontSize: 10.5, color: SOFT },
  ref: { fontFamily: BOLD, color: MARK },
  h2: { fontFamily: BOLD, fontSize: 16, letterSpacing: -0.4, marginTop: 16, marginBottom: 6 },
  h3: { fontFamily: BOLD, fontSize: 12.5, marginTop: 12, marginBottom: 4 },
  paragraph: { fontSize: TEXT, lineHeight: 1.62, marginBottom: 10 },
  bold: { fontFamily: BOLD },
  italic: { fontFamily: "Helvetica-Oblique" },
  boldItalic: { fontFamily: "Helvetica-BoldOblique" },
  code: { fontFamily: "Courier", fontSize: 10.5 },
  blockquote: { backgroundColor: "#f4f2f7", borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, marginTop: 4, marginBottom: 14 },
  blockquoteText: { fontSize: TEXT, lineHeight: 1.55 },
  listItem: { flexDirection: "row", marginBottom: 5 },
  bullet: { width: 18, fontFamily: BOLD, fontSize: TEXT, lineHeight: 1.6, color: MARK },
  listText: { flex: 1, fontSize: TEXT, lineHeight: 1.6 },
  divider: { borderBottomWidth: 1, borderBottomColor: "#e2dfe8", marginVertical: 18 },
  footer: { position: "absolute", bottom: 34, left: 62, right: 62, flexDirection: "row", justifyContent: "space-between", fontSize: 9.5, color: SOFT },
})

function renderSegments(segments: PdfSegment[]) {
  return segments.map((seg, i) => {
    const style = seg.bold && seg.italic ? s.boldItalic : seg.bold ? s.bold : seg.italic ? s.italic : seg.code ? s.code : null
    if (!style) return seg.text
    return <Text key={i} style={style}>{seg.text}</Text>
  })
}

function renderNode(node: PdfNode, i: number) {
  switch (node.type) {
    case "heading":
      return <Text key={i} style={node.level === 2 ? s.h2 : s.h3}>{renderSegments(node.segments)}</Text>
    case "paragraph":
      return <Text key={i} style={s.paragraph}>{renderSegments(node.segments)}</Text>
    case "blockquote":
      return <View key={i} style={s.blockquote}><Text style={s.blockquoteText}>{renderSegments(node.segments)}</Text></View>
    case "listitem":
      return (
        <View key={i} style={s.listItem}>
          <Text style={s.bullet}>{node.marker}</Text>
          <Text style={s.listText}>{renderSegments(node.segments)}</Text>
        </View>
      )
    case "divider":
      return <View key={i} style={s.divider} />
  }
}

export interface SelahDocumentProps {
  title:   string
  content: string
  meta: {
    label?:   string
    ref?:     string
    date?:    string
    tags?:    string[]
  }
}

export function SelahDocument({ title, content, meta }: SelahDocumentProps) {
  const nodes = htmlToNodes(content)

  return (
    <Document title={title} author="Selah" creator="Selah" language="pt-BR">
      <Page size="A4" style={s.page}>
        <Text style={s.title}>{title}</Text>
        <View style={s.metaRow}>
          {meta.ref && <Text style={s.ref}>{meta.ref}</Text>}
          {meta.label && <Text>{meta.label}</Text>}
          {meta.date && <Text>{meta.date}</Text>}
          {meta.tags?.map(t => <Text key={t}>#{t}</Text>)}
        </View>

        {nodes.map((node, i) => renderNode(node, i))}

        <View style={s.footer} fixed>
          <Text>Selah</Text>
          <Text render={({ pageNumber, totalPages }) => `${pageNumber} de ${totalPages}`} />
        </View>
      </Page>
    </Document>
  )
}

"use client"

import { cn } from "@/lib/utils"
import { VERSIONS } from "@/lib/bible-reader"
import { ReaderPanel } from "@/components/bible/ReaderPanel"
import type { BiblePageState } from "@/hooks/useBiblePage"

export function BibleComparePanel({
  book, chapter, version, compareOpen, compareVerseNum, compareData, compareLoading, setCompareOpen,
}: Pick<BiblePageState,
  "book" | "chapter" | "version" | "compareOpen" | "compareVerseNum" |
  "compareData" | "compareLoading" | "setCompareOpen"
>) {
  if (!compareOpen || compareVerseNum === null) return null
  return (
    <ReaderPanel title={`${book.name} ${chapter}:${compareVerseNum} em cada versão`} onClose={() => setCompareOpen(false)}>
      <dl className="rp-versions" aria-busy={compareLoading}>
        {VERSIONS.map(v => (
          <div key={v.id} className={cn(version === v.id && "is-on")}>
            <dt title={v.desc}>{v.label}</dt>
            <dd>{compareLoading ? <span className="rp-wait" /> : compareData[v.id] || "Não abriu nesta versão agora."}</dd>
          </div>
        ))}
      </dl>
    </ReaderPanel>
  )
}

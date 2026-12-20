import type { DocumentChunk } from '../types'
import type { ExtractedPage } from './pdf'

export function chunkPages(
  pages: ExtractedPage[],
  chunkSize = 900,
  overlap = 150,
): DocumentChunk[] {
  const chunks: DocumentChunk[] = []

  for (const { page, text } of pages) {
    const normalized = text.replace(/\s+/g, ' ').trim()
    if (!normalized) continue

    let start = 0
    let index = 0

    while (start < normalized.length) {
      let end = Math.min(start + chunkSize, normalized.length)

      if (end < normalized.length) {
        const lastSpace = normalized.lastIndexOf(' ', end)
        if (lastSpace > start + chunkSize * 0.6) {
          end = lastSpace
        }
      }

      const chunkText = normalized.slice(start, end).trim()
      if (chunkText) {
        chunks.push({
          id: `${page}-${index}`,
          page,
          text: chunkText,
        })
        index++
      }

      if (end >= normalized.length) break
      start = Math.max(end - overlap, start + 1)
    }
  }

  return chunks
}
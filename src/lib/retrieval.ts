import type { DocumentChunk } from '../types'

export interface RetrievedChunk {
  chunk: DocumentChunk
  score: number
}

function cosineSimilarity(a: number[], b: number[]): number {
  let sum = 0
  const length = Math.min(a.length, b.length)

  for (let index = 0; index < length; index++) {
    sum += a[index] * b[index]
  }

  return sum
}

export function findRelevantChunks(
  queryEmbedding: number[],
  chunks: DocumentChunk[],
  limit = 4,
): RetrievedChunk[] {
  return chunks
    .filter((chunk) => chunk.embedding)
    .map((chunk) => ({
      chunk,
      score: cosineSimilarity(queryEmbedding, chunk.embedding!),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
}
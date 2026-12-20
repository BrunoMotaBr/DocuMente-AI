async function embedBatch(
  texts: string[],
  taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY',
): Promise<number[][]> {
  const response = await fetch('/api/embed', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texts, taskType }),
  })

  const data = (await response.json().catch(() => null)) as {
    embeddings?: number[][]
    error?: string
  } | null

  if (!response.ok || !data?.embeddings) {
    throw new Error(data?.error ?? 'Não consegui gerar os embeddings.')
  }

  return data.embeddings
}

export async function embedTexts(
  texts: string[],
  taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY',
): Promise<number[][]> {
  const batchSize = 50
  const embeddings: number[][] = []

  for (let start = 0; start < texts.length; start += batchSize) {
    const batch = texts.slice(start, start + batchSize)
    embeddings.push(...(await embedBatch(batch, taskType)))
  }

  return embeddings
}
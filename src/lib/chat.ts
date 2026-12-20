import type { RetrievedChunk } from './retrieval'

export async function askDocument(
  question: string,
  retrieved: RetrievedChunk[],
): Promise<string> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      excerpts: retrieved.map(({ chunk }) => ({
        page: chunk.page,
        text: chunk.text,
      })),
    }),
  })

  const data = (await response.json().catch(() => null)) as {
    answer?: string
    error?: string
  } | null

  if (!response.ok || !data?.answer) {
    throw new Error(data?.error ?? 'Não consegui gerar a resposta.')
  }

  return data.answer
}
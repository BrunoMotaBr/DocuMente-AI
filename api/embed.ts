interface EmbedRequest {
  texts: string[]
  taskType: 'RETRIEVAL_DOCUMENT' | 'RETRIEVAL_QUERY'
}

function normalize(values: number[]): number[] {
  const length = Math.sqrt(values.reduce((sum, value) => sum + value * value, 0))
  return length === 0 ? values : values.map((value) => value / length)
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY
  const model = process.env.GEMINI_EMBEDDING_MODEL ?? 'gemini-embedding-001'

  if (!apiKey) {
    return Response.json(
      { error: 'GEMINI_API_KEY não configurada no servidor.' },
      { status: 500 },
    )
  }

  const body = (await request.json().catch(() => null)) as EmbedRequest | null

  if (
    !body ||
    !Array.isArray(body.texts) ||
    body.texts.length === 0 ||
    body.texts.length > 100 ||
    body.texts.some((text) => typeof text !== 'string' || !text.trim() || text.length > 10000) ||
    !['RETRIEVAL_DOCUMENT', 'RETRIEVAL_QUERY'].includes(body.taskType)
  ) {
    return Response.json({ error: 'Requisição inválida.' }, { status: 400 })
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:batchEmbedContents`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        requests: body.texts.map((text) => ({
          model: `models/${model}`,
          content: { parts: [{ text }] },
          taskType: body.taskType,
          outputDimensionality: 768,
        })),
      }),
    },
  )

  if (!response.ok) {
    console.error('Gemini embeddings error', response.status, await response.text())
    return Response.json(
      { error: 'Não consegui gerar os embeddings agora.' },
      { status: 502 },
    )
  }

  const data = (await response.json()) as {
    embeddings?: { values: number[] }[]
  }

  if (!data.embeddings || data.embeddings.length !== body.texts.length) {
    return Response.json(
      { error: 'A Gemini retornou embeddings incompletos.' },
      { status: 502 },
    )
  }

  return Response.json({
    embeddings: data.embeddings.map((embedding) => normalize(embedding.values)),
  })
}
interface ChatRequest {
  question: string
  excerpts: { page: number; text: string }[]
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY
  const model = process.env.GEMINI_CHAT_MODEL ?? 'gemini-3.5-flash-lite'

  if (!apiKey) {
    return Response.json(
      { error: 'GEMINI_API_KEY não configurada no servidor.' },
      { status: 500 },
    )
  }

  const body = (await request.json().catch(() => null)) as ChatRequest | null

  if (
    !body ||
    typeof body.question !== 'string' ||
    !body.question.trim() ||
    body.question.length > 1000 ||
    !Array.isArray(body.excerpts) ||
    body.excerpts.length === 0 ||
    body.excerpts.length > 6 ||
    body.excerpts.some(
      (excerpt) =>
        !Number.isInteger(excerpt.page) ||
        typeof excerpt.text !== 'string' ||
        !excerpt.text.trim() ||
        excerpt.text.length > 4000,
    )
  ) {
    return Response.json({ error: 'Requisição inválida.' }, { status: 400 })
  }

  const context = body.excerpts
    .map(
      (excerpt, index) =>
        `[Trecho ${index + 1} — página ${excerpt.page}]\n${excerpt.text}`,
    )
    .join('\n\n')

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: 'Você responde perguntas sobre um documento usando somente os trechos fornecidos. Responda em português brasileiro, de forma direta. Cite a página no formato [página X] sempre que usar uma informação. Se a resposta não estiver nos trechos, diga que não encontrou essa informação no documento. Nunca invente nem use conhecimento externo.',
            },
          ],
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Trechos do documento:\n\n${context}\n\nPergunta: ${body.question}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 800,
        },
      }),
    },
  )

  if (!response.ok) {
    console.error('Gemini chat error', response.status, await response.text())
    return Response.json(
      { error: 'Não consegui gerar a resposta agora.' },
      { status: 502 },
    )
  }

  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[]
  }

  const answer = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? '')
    .join('')
    .trim()

  if (!answer) {
    return Response.json(
      { error: 'A Gemini retornou uma resposta vazia.' },
      { status: 502 },
    )
  }

  return Response.json({ answer })
}
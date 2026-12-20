import { useState } from 'react'
import ChatPanel from './components/ChatPanel'
import UploadPanel from './components/UploadPanel'
import { chunkPages } from './lib/chunk'
import { extractPdfPages } from './lib/pdf'
import type { ChatMessage, LoadedDocument } from './types'
import { embedTexts } from './lib/embeddings'


const initialMessages: ChatMessage[] = [
  {
    id: crypto.randomUUID(),
    role: 'assistant',
    content:
      'Olá! Envie um PDF ao lado e me pergunte qualquer coisa sobre ele. Vou responder usando o conteúdo do documento e mostrar de onde tirei cada informação.',
  },
]

export default function App() {
  const [document, setDocument] = useState<LoadedDocument | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState('')

  function addAssistantMessage(content: string) {
    setMessages((previous) => [
      ...previous,
      { id: crypto.randomUUID(), role: 'assistant', content },
    ])
  }

  async function handleFileSelect(file: File) {
    setIsProcessing(true)

    try {
      const pages = await extractPdfPages(file)
      const rawChunks = chunkPages(pages)

      if (rawChunks.length === 0) {
        throw new Error(
          'Não encontrei texto extraível nesse PDF. Se ele for escaneado como imagem, seria necessário OCR.',
        )
      }
      const embeddings = await embedTexts(
        rawChunks.map((chunk) => chunk.text),
        'RETRIEVAL_DOCUMENT',
      )
      const chunks = rawChunks.map((chunk, index) => ({
        ...chunk,
        embedding: embeddings[index],
      }))

      setDocument({ name: file.name, pageCount: pages.length, chunks })
      addAssistantMessage(
          `Documento "${file.name}" processado e indexado: ${pages.length} página(s) e ${chunks.length} trecho(s) prontos para busca. Já pode perguntar.`,
      )
    } catch (error) {
      console.error(error)
      addAssistantMessage(
        error instanceof Error
          ? error.message
          : 'Não consegui processar esse PDF. Tenta outro arquivo?',
      )
    } finally {
      setIsProcessing(false)
    }
  }

  function handleSubmit() {
    const question = input.trim()
    if (!question) return

    setMessages((previous) => [
      ...previous,
      { id: crypto.randomUUID(), role: 'user', content: question },
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: document
          ? `Seu documento já foi dividido em ${document.chunks.length} trecho(s). No próximo passo, ligo a busca por significado e a Gemini para responder de verdade, com as fontes.`
          : 'Primeiro envie um PDF ao lado, para eu responder usando o conteúdo dele.',
      },
    ])
    setInput('')
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="mx-auto max-w-6xl space-y-8 px-6 py-10">
        <header className="space-y-2">
          <p className="text-sm uppercase tracking-[0.3em] text-emerald-400">
            React + TypeScript + RAG
          </p>
          <h1 className="text-4xl font-bold">DocuMente AI</h1>
          <p className="text-zinc-400">Converse com seus PDFs usando RAG.</p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <UploadPanel
            fileName={document?.name ?? null}
            isProcessing={isProcessing}
            summary={
              document
                ? `${document.pageCount} página(s) · ${document.chunks.length} trecho(s)`
                : null
            }
            onFileSelect={handleFileSelect}
          />
          <ChatPanel
            messages={messages}
            input={input}
            onInputChange={setInput}
            onSubmit={handleSubmit}
          />
        </div>
      </div>
    </main>
  )
}
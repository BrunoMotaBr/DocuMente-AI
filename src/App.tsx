import { useState } from 'react'
import ChatPanel from './components/ChatPanel'
import UploadPanel from './components/UploadPanel'
import { askDocument } from './lib/chat'
import { chunkPages } from './lib/chunk'
import { demoDocument } from './lib/demo'
import { embedTexts } from './lib/embeddings'
import type { ExtractedPage } from './lib/pdf'
import { findRelevantChunks } from './lib/retrieval'
import type { ChatMessage, LoadedDocument, SourceCitation } from './types'

const initialMessages: ChatMessage[] = [
  {
    id: crypto.randomUUID(),
    role: 'assistant',
    content:
      'Olá! Envie um PDF ao lado e me pergunte qualquer coisa sobre ele. Vou responder usando o conteúdo do documento e mostrar de onde tirei cada informação.',
  },
]

const suggestedQuestions = [
  'Resuma o documento em tópicos',
  'Quais são os pontos principais?',
  'O que eu deveria saber primeiro?',
]

export default function App() {
  const [document, setDocument] = useState<LoadedDocument | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState('')
  const [isAnswering, setIsAnswering] = useState(false)

  function addAssistantMessage(content: string, citations?: SourceCitation[]) {
    setMessages((previous) => [
      ...previous,
      { id: crypto.randomUUID(), role: 'assistant', content, citations },
    ])
  }

  async function processDocument(name: string, pages: ExtractedPage[]) {
    setIsProcessing(true)

    try {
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

      setDocument({ name, pageCount: pages.length, chunks })
      setMessages([
        ...initialMessages,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Documento "${name}" processado e indexado: ${pages.length} página(s) e ${chunks.length} trecho(s) prontos para busca. Já pode perguntar.`,
        },
      ])
    } catch (error) {
      console.error(error)
      addAssistantMessage(
        error instanceof Error
          ? error.message
          : 'Não consegui processar esse documento. Tenta outro arquivo?',
      )
    } finally {
      setIsProcessing(false)
    }
  }

  async function handleFileSelect(file: File) {
    if (file.size > 10 * 1024 * 1024) {
      addAssistantMessage(
        'Esse PDF passa de 10 MB. Para esta demonstração, envia um arquivo menor, por favor.',
      )
      return
    }

    try {
      const { extractPdfPages } = await import('./lib/pdf')
      const pages = await extractPdfPages(file)
      await processDocument(file.name, pages)
    } catch (error) {
      console.error(error)
      addAssistantMessage('Não consegui ler esse PDF. Tenta outro arquivo?')
    }
  }

  function handleDemoSelect() {
    void processDocument(demoDocument.name, demoDocument.pages)
  }

  async function submitQuestion(questionText: string) {
    const question = questionText.trim()
    if (!question || isAnswering) return

    setMessages((previous) => [
      ...previous,
      { id: crypto.randomUUID(), role: 'user', content: question },
    ])
    setInput('')

    if (!document) {
      addAssistantMessage(
        'Primeiro envie um PDF ao lado, para eu responder usando o conteúdo dele.',
      )
      return
    }

    setIsAnswering(true)

    try {
      const [queryEmbedding] = await embedTexts([question], 'RETRIEVAL_QUERY')
      const retrieved = findRelevantChunks(queryEmbedding, document.chunks)
      const answer = await askDocument(question, retrieved)
      const foundInDocument = !answer.startsWith('Não encontrei')

      addAssistantMessage(
        answer,
        foundInDocument
          ? retrieved.map(({ chunk, score }) => ({
              page: chunk.page,
              excerpt:
                chunk.text.length > 280
                  ? `${chunk.text.slice(0, 280)}...`
                  : chunk.text,
              score,
            }))
          : undefined,
      )
    } catch (error) {
      console.error(error)
      addAssistantMessage(
        error instanceof Error
          ? error.message
          : 'Algo deu errado ao responder. Tenta de novo?',
      )
    } finally {
      setIsAnswering(false)
    }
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
            onDemoSelect={handleDemoSelect}
          />
          <ChatPanel
            messages={messages}
            input={input}
            isAnswering={isAnswering}
            suggestions={document ? suggestedQuestions : []}
            onInputChange={setInput}
            onSubmit={() => void submitQuestion(input)}
            onSuggestionSelect={(question) => void submitQuestion(question)}
          />
        </div>
      </div>
    </main>
  )
}
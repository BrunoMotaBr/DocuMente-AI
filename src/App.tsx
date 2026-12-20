import { useState } from 'react'
import ChatPanel from './components/ChatPanel'
import UploadPanel from './components/UploadPanel'
import type { ChatMessage } from './types'

const initialMessages: ChatMessage[] = [
  {
    id: crypto.randomUUID(),
    role: 'assistant',
    content:
      'Olá! Envie um PDF ao lado e me pergunte qualquer coisa sobre ele. Vou responder usando o conteúdo do documento e mostrar de onde tirei cada informação.',
  },
]

export default function App() {
  const [fileName, setFileName] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState('')

  function handleFileSelect(file: File) {
    setFileName(file.name)
    setMessages((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `Documento "${file.name}" selecionado. No próximo passo, vou extrair o texto dele para começar a responder suas perguntas.`,
      },
    ])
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
        content:
          'Ainda não estou conectado ao documento. Assim que ligarmos a extração do PDF e a Gemini, respondo de verdade, com as fontes.',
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
          <UploadPanel fileName={fileName} onFileSelect={handleFileSelect} />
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
import { useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import type { ChatMessage } from '../types'

interface ChatPanelProps {
  messages: ChatMessage[]
  input: string
  isAnswering: boolean
  onInputChange: (value: string) => void
  onSubmit: () => void
  suggestions: string[]
  onSuggestionSelect: (suggestion: string) => void
}

export default function ChatPanel({
  messages,
  input,
  isAnswering,
  onInputChange,
  onSubmit,
  suggestions,
  onSuggestionSelect
}: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isAnswering])

  return (
    <section className="flex min-h-[560px] flex-col rounded-2xl border border-zinc-800 bg-zinc-900">
      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={
              message.role === 'user' ? 'flex justify-end' : 'flex justify-start'
            }
          >
            <div
              className={
                message.role === 'user'
                  ? 'max-w-[80%] rounded-2xl bg-emerald-500 px-4 py-3 text-zinc-950'
                  : 'max-w-[80%] rounded-2xl bg-zinc-800 px-4 py-3 text-zinc-100'
              }
            >
              {message.role === 'user' ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {message.content}
                </p>
              ) : (
                <div className="space-y-2 text-sm leading-relaxed [&_li]:ml-5 [&_ol]:list-decimal [&_ol]:space-y-1 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:space-y-1">
                  <ReactMarkdown>{message.content}</ReactMarkdown>
                </div>
              )}

              {message.citations && message.citations.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-zinc-700 pt-3">
                  {message.citations.map((citation, index) => (
                    <p key={index} className="text-xs text-zinc-400">
                      Página {citation.page}
                      {citation.score !== undefined &&
                        ` · relevância ${Math.round(citation.score * 100)}%`}
                      : “{citation.excerpt}”
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-zinc-800 px-4 pt-4">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={isAnswering}
              onClick={() => onSuggestionSelect(suggestion)}
              className="rounded-full border border-zinc-700 px-3 py-1.5 text-xs text-zinc-300 transition hover:border-emerald-400 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <form
        className="flex gap-3 border-t border-zinc-800 p-4"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
      >
        <input
          value={input}
          disabled={isAnswering}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder="Pergunte algo sobre o documento..."
          className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500 focus:border-emerald-400 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || isAnswering}
          className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isAnswering ? 'Pensando...' : 'Enviar'}
        </button>
      </form>
    </section>
  )
}
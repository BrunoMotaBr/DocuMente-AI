import type { ChatMessage } from '../types'

interface ChatPanelProps {
  messages: ChatMessage[]
  input: string
  isAnswering: boolean
  onInputChange: (value: string) => void
  onSubmit: () => void
}

export default function ChatPanel({
  messages,
  input,
  onInputChange,
  onSubmit,
  isAnswering,
}: ChatPanelProps) {
  return (
    <section className="flex min-h-[560px] flex-col rounded-2xl border border-zinc-800 bg-zinc-900">
      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div
              className={
                message.role === 'user'
                  ? 'max-w-[80%] rounded-2xl bg-emerald-500 px-4 py-3 text-zinc-950'
                  : 'max-w-[80%] rounded-2xl bg-zinc-800 px-4 py-3 text-zinc-100'
              }
            >
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>

              {message.citations && message.citations.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-zinc-700 pt-3">
                  {message.citations.map((citation, index) => (
                    <p key={index} className="text-xs text-zinc-400">
                      Página {citation.page}: {citation.score !== undefined &&
                            ` · relevância ${Math.round(citation.score * 100)}%`}
                          : “{citation.excerpt}”
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <form
        className="flex gap-3 border-t border-zinc-800 p-4"
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit()
        }}
      >
        <input
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder="Pergunte algo sobre o documento..."
          className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-500 focus:border-emerald-400"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
            {isAnswering ? 'Pensando...' : 'Enviar'}
        </button>
      </form>
    </section>
  )
}
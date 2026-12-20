interface UploadPanelProps {
  fileName: string | null
  onFileSelect: (file: File) => void
}

export default function UploadPanel({ fileName, onFileSelect }: UploadPanelProps) {
  return (
    <section className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold">Seu documento</h2>
        <p className="text-sm text-zinc-400">
          Envie um PDF e pergunte qualquer coisa sobre o conteúdo dele.
        </p>
      </div>

      <label className="block cursor-pointer rounded-xl border border-dashed border-zinc-700 p-6 text-center transition hover:border-emerald-400">
        <span className="font-medium text-emerald-400">Selecionar PDF</span>
        <span className="mt-1 block text-sm text-zinc-400">
          {fileName ?? 'Nenhum documento carregado'}
        </span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) onFileSelect(file)
          }}
        />
      </label>

      <ol className="space-y-2 text-sm text-zinc-400">
        <li>1. Envie um PDF</li>
        <li>2. Faça uma pergunta</li>
        <li>3. Receba a resposta com as fontes</li>
      </ol>
    </section>
  )
}
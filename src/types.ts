export type ChatRole = 'user' | 'assistant'

export interface SourceCitation {
  page: number
  excerpt: string
  score?: number
}

export interface ChatMessage {
  id: string
  role: ChatRole
  content: string
  citations?: SourceCitation[]
}

export interface DocumentChunk {
  id: string
  page: number
  text: string
  embedding?: number[]
}

export interface LoadedDocument {
  name: string
  pageCount: number
  chunks: DocumentChunk[]
}
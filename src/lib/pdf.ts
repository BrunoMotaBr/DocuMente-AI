import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerUrl

export interface ExtractedPage {
  page: number
  text: string
}

export async function extractPdfPages(file: File): Promise<ExtractedPage[]> {
  const data = new Uint8Array(await file.arrayBuffer())
  const loadingTask = getDocument({ data })
  const pdf = await loadingTask.promise

  try {
    const pages: ExtractedPage[] = []

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber)
      const content = await page.getTextContent()
      const text = content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')

      pages.push({ page: pageNumber, text })
    }

    return pages
  } finally {
    await loadingTask.destroy()
  }
}